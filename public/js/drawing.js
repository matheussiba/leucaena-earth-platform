// IIFE module: polygon draw/edit/delete tools and a central mode state machine.
// Loaded version marker: bump when shipping hole-tool diagnostics so we can
// confirm a fresh bundle reached the browser (look for it in DevTools console).
console.info('[leucena/drawing] build v4 — fix Polygon.getClickable() crash that killed click handler');
window.LeucenaDrawing = (function () {
  // Ray-casting point-in-ring test (matches server-side pointInPolygon)
  function pointInRing(lng, lat, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }

  let drawingManager = null;
  let activeMode = 'select';
  const drawnPolygons = {}; // keyed by polygon UUID
  const polyBounds = {}; // LatLngBounds per id for viewport culling
  /** When set (QC review "only this cell"), polygons from other grid cells are hidden. */
  let _qcCellFilterId = null;
  let holeTargetId = null;
  /** Cleared whenever a new QC hole session starts or is aborted — avoids stacked pollers. */
  let _qcHolePoller = null;

  /** Disambiguate QC review cell vs sidebar-selected cell in hole/draw logs. */
  function _cellLogCtx() {
    const qc = typeof LeucenaQC !== 'undefined' && LeucenaQC.getReviewCellId ? LeucenaQC.getReviewCellId() : null;
    const sel = typeof LeucenaApp !== 'undefined' && LeucenaApp.getSelectedCellId ? LeucenaApp.getSelectedCellId() : null;
    return { selectedCellId: sel, qcReviewCellId: qc };
  }

  function _shouldPolygonsBeClickable() {
    if (activeMode === 'draw' || manualDrawState || manualHoleState) return false;
    if (typeof LeucenaStreetView !== 'undefined' && LeucenaStreetView.isActive && LeucenaStreetView.isActive()) return false;
    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.isPointModeActive && LeucenaApp.isPointModeActive()) return false;
    if (typeof LeucenaQC !== 'undefined' && LeucenaQC.getReviewCellId && LeucenaQC.getReviewCellId()) return true;
    const locked = typeof LeucenaApp !== 'undefined' && LeucenaApp.isEditing && LeucenaApp.isEditing();
    if (!locked) return false;
    return activeMode === 'edit' || activeMode === 'delete' || activeMode === 'hole';
  }

  function syncClickable() {
    setClickable(_shouldPolygonsBeClickable());
  }

  /**
   * Snapshot of how many polygons are currently clickable / non-clickable.
   * Used by hole_mode_ready / poly_click_in_hole_mode logs so we can spot
   * cases where setClickable(false) leaked from a previous flow and the
   * Buraco tool just sits there ignoring polygon clicks.
   */
  function _polygonsClickableSnapshot() {
    // google.maps.Polygon does NOT expose getClickable() (unlike Marker), so
    // we read the property via MVCObject.get('clickable'). An earlier version
    // called getClickable() directly: it threw TypeError, which propagated
    // through the diagnostic logEvent() argument list and aborted the
    // surrounding setMode/poly.click handler before selectHoleTarget could
    // run — that was the actual cause of the "Buraco tool ignores my clicks"
    // bug, not a stale clickable flag at all.
    const all = Object.values(drawnPolygons);
    let clickable = 0, nonClickable = 0, nullPoly = 0;
    for (const e of all) {
      if (!e || !e.gmapsPoly) { nullPoly++; continue; }
      if (e.gmapsPoly.get('clickable') !== false) clickable++; else nonClickable++;
    }
    return { total: all.length, clickable, nonClickable, nullPoly };
  }

  /** Defensive wrapper so a buggy diagnostic field never aborts a real flow. */
  function _safeLog(event, cellId, objId, fn) {
    if (typeof LeucenaApp === 'undefined' || !LeucenaApp.logEvent) return;
    let payload;
    try { payload = fn(); } catch (err) {
      payload = { _diag_error: String((err && err.message) || err) };
    }
    try { LeucenaApp.logEvent(event, cellId, objId, payload); } catch (_) { /* never break callers */ }
  }

  const deleteUndoStack = [];
  const editUndoStack = [];
  let manualDrawState = null;
  let manualHoleState = null;
  let _areaLabelsVisible = false;
  // Tool flags: _pendingToolSwitch = target mode while safety modal open; _suppressDrawRestart skips draw auto-restart after completeManualDraw when switching tools.
  // _pendingAfterConfirm holds an external { onProceed, onCancel } pair for callers outside the tool bar
  // (e.g. entering point-insertion mode) that also need to gate on an unfinished polygon.
  let _editModified = false;
  let _pendingToolSwitch = null;
  let _pendingAfterConfirm = null;
  let _suppressDrawRestart = false;
  let _pendingDeleteId = null;
  let _lastMouseLatLng = null;

  const POLY_STYLE_MEMBER = {
    strokeColor: '#84cc16',
    strokeOpacity: 0.9,
    strokeWeight: 2.5,
    fillColor: '#84cc16',
    fillOpacity: 0.10
  };

  const POLY_STYLE_CONTRIBUTOR = {
    strokeColor: '#f97316',
    strokeOpacity: 0.9,
    strokeWeight: 2.5,
    fillColor: '#f97316',
    fillOpacity: 0.10
  };

  // Phase 6 — QC review.
  //
  // Contributor polygons get one color per `qc_status` so admin/team can
  // see review state at a glance — same hues as the QC status badges in
  // qc.js / style.css (`.qc-status-*`) so the map and panel stay in sync:
  //   unreviewed → orange (default contributor color, "in queue")
  //   flagged    → blue   (#3b82f6, "needs another look later")
  //   rejected   → red    (#ef4444, "do not use as-is")
  //   approved   → violet (#a855f7, "curated, OK")
  // Contributors never see the QC distinction (always green/member style).
  const POLY_STYLE_CONTRIBUTOR_APPROVED = {
    strokeColor: '#a855f7',
    strokeOpacity: 0.95,
    strokeWeight: 2.5,
    fillColor: '#a855f7',
    fillOpacity: 0.12
  };

  const POLY_STYLE_CONTRIBUTOR_FLAGGED = {
    strokeColor: '#3b82f6',
    strokeOpacity: 0.95,
    strokeWeight: 2.5,
    fillColor: '#3b82f6',
    fillOpacity: 0.12
  };

  const POLY_STYLE_CONTRIBUTOR_REJECTED = {
    strokeColor: '#ef4444',
    strokeOpacity: 0.95,
    strokeWeight: 2.5,
    fillColor: '#ef4444',
    fillOpacity: 0.10
  };

  // Polygon currently focused inside the QC review carousel — cyan border
  // mirrors the "selected cell" highlight used by the grid layer so the
  // visual language is consistent across the platform.
  const POLY_STYLE_QC_FOCUS = {
    strokeColor: '#00FFFF',
    strokeOpacity: 1,
    strokeWeight: 4,
    fillColor: '#00FFFF',
    fillOpacity: 0.08,
    zIndex: 25
  };

  // Client-side geodesic area (mirrors server) for labels and consistency checks.
  function ringAreaM2(ring) {
    const toRad = Math.PI / 180, R = 6371000;
    let area = 0;
    for (let i = 0, len = ring.length; i < len; i++) {
      const [lng1, lat1] = ring[i];
      const [lng2, lat2] = ring[(i + 1) % len];
      area += (lng2 - lng1) * toRad * (2 + Math.sin(lat1 * toRad) + Math.sin(lat2 * toRad));
    }
    return Math.abs(area * R * R / 2);
  }

  function calcAreaHa(geometry) {
    if (!geometry || !geometry.coordinates) return 0;
    const coords = geometry.coordinates;
    let area = ringAreaM2(coords[0]);
    for (let i = 1; i < coords.length; i++) area -= ringAreaM2(coords[i]);
    return Math.max(0, area) / 10000;
  }

  /** Área líquida atual (ha) a partir dos paths no mapa — usado pelo painel QC. */
  function getLiveAreaHaForPolygon(id) {
    const entry = drawnPolygons[id];
    if (!entry || !entry.gmapsPoly) return null;
    try {
      const coords = pathsToGeoJSONCoords(entry.gmapsPoly);
      return calcAreaHa({ type: 'Polygon', coordinates: coords });
    } catch (_) {
      return null;
    }
  }

  function formatAreaLabel(ha) {
    if (ha < 0.1) {
      const m2 = Math.round(ha * 10000);
      return m2.toLocaleString() + ' m²';
    }
    return ha.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' ha';
  }

  // Custom OverlayView for area text at centroid; lazy class factory until google.maps exists.
  let _AreaLabelOverlay = null;

  function getAreaLabelOverlayClass() {
    if (_AreaLabelOverlay) return _AreaLabelOverlay;
    _AreaLabelOverlay = class extends google.maps.OverlayView {
      constructor(position, text, map) {
        super();
        this._position = position;
        this._text = text;
        this._div = null;
        this.setMap(map);
      }

      onAdd() {
        const div = document.createElement('div');
        div.className = 'poly-area-label';
        div.textContent = this._text;
        this._div = div;
        this.getPanes().overlayLayer.appendChild(div);
      }

      draw() {
        if (!this._div) return;
        const proj = this.getProjection();
        if (!proj) return;
        const pos = proj.fromLatLngToDivPixel(this._position);
        if (!pos) return;
        this._div.style.left = pos.x + 'px';
        this._div.style.top = pos.y + 'px';
      }

      onRemove() {
        if (this._div && this._div.parentNode) {
          this._div.parentNode.removeChild(this._div);
        }
        this._div = null;
      }

      updatePosition(latLng) {
        this._position = latLng;
        this.draw();
      }

      updateText(text) {
        this._text = text;
        if (this._div) this._div.textContent = text;
      }

      setVisible(visible) {
        if (this._div) this._div.style.display = visible ? '' : 'none';
      }
    };
    return _AreaLabelOverlay;
  }

  function polygonCentroid(geometry) {
    const ring = geometry.coordinates[0];
    let sumLat = 0, sumLng = 0;
    const n = ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
      ? ring.length - 1 : ring.length;
    for (let i = 0; i < n; i++) {
      sumLng += ring[i][0];
      sumLat += ring[i][1];
    }
    return new google.maps.LatLng(sumLat / n, sumLng / n);
  }

  function createAreaLabel(geometry, areaHa, map) {
    const center = polygonCentroid(geometry);
    const text = formatAreaLabel(areaHa);
    const Cls = getAreaLabelOverlayClass();
    return new Cls(center, text, map);
  }

  const HOLE_HIGHLIGHT = {
    strokeColor: '#f59e0b',
    strokeWeight: 3.5,
    fillColor: '#f59e0b',
    fillOpacity: 0.15
  };

  let showMemberMasks = true;
  let showContributorMasks = true;
  /**
   * QC status visibility (only meaningful for contributor masks viewed by team+).
   * Toggled from the sidebar via setQcStatusVisible(). Members ignore these flags.
   */
  const _qcVisible = { unreviewed: true, flagged: true, rejected: true, approved: true };

  function isMemberRole(role) {
    return role === 'admin' || role === 'team';
  }

  function getPolyStyle(creatorRole, qcStatus) {
    const viewerRole = typeof LeucenaApp !== 'undefined' ? LeucenaApp.getEffectiveRole() : null;
    if (!viewerRole || viewerRole === 'contributor') return POLY_STYLE_MEMBER;
    if (isMemberRole(creatorRole)) return POLY_STYLE_MEMBER;
    // Contributor-made polygon viewed by team/admin/superadmin: distinct
    // colors per QC status (mirrors the status badges in the review panel).
    switch (qcStatus) {
      case 'approved': return POLY_STYLE_CONTRIBUTOR_APPROVED;
      case 'flagged':  return POLY_STYLE_CONTRIBUTOR_FLAGGED;
      case 'rejected': return POLY_STYLE_CONTRIBUTOR_REJECTED;
      case 'unreviewed':
      default:         return POLY_STYLE_CONTRIBUTOR;
    }
  }

  function shouldShowPoly(creatorRole, qcStatus) {
    const viewerRole = typeof LeucenaApp !== 'undefined' ? LeucenaApp.getEffectiveRole() : null;
    if (!viewerRole || viewerRole === 'contributor') return true;
    if (isMemberRole(creatorRole)) return showMemberMasks;
    if (!showContributorMasks) return false;
    const s = qcStatus || 'unreviewed';
    return _qcVisible[s] !== false;
  }

  function init() {
    loadAllPolygons();
    setupToolbar();
    setupUndoHandler();
    const map = typeof LeucenaMap !== 'undefined' ? LeucenaMap.getMap() : null;
    if (map) {
      map.addListener('mousemove', (e) => { _lastMouseLatLng = e.latLng; });

      // DOM-level fallback: Google Maps mousemove can miss events when overlays
      // intercept them. An OverlayView projection converts pixel → lat/lng reliably.
      const projOverlay = new google.maps.OverlayView();
      projOverlay.onAdd = projOverlay.draw = projOverlay.onRemove = function () {};
      projOverlay.setMap(map);
      map.getDiv().addEventListener('mousemove', (e) => {
        try {
          const proj = projOverlay.getProjection();
          if (!proj) return;
          const rect = map.getDiv().getBoundingClientRect();
          _lastMouseLatLng = proj.fromContainerPixelToLatLng(
            new google.maps.Point(e.clientX - rect.left, e.clientY - rect.top)
          );
        } catch (_) { /* projection not ready yet */ }
      });
    }
  }

  function isInputFocused() {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }

  function setupUndoHandler() {
    document.addEventListener('keydown', (e) => {
      if (isInputFocused()) return;

      const cellLocked = typeof LeucenaApp !== 'undefined' && LeucenaApp.isEditing && LeucenaApp.isEditing();

      if (cellLocked && typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('keypress', LeucenaApp.getSelectedCellId(), null, { key: e.key, shift: e.shiftKey, ctrl: e.ctrlKey, mode: activeMode });
      }

      if (e.shiftKey && (e.key === 'C' || e.key === 'c') && cellLocked) {
        e.preventDefault();
        if (activeMode === 'draw') {
          if (isPolygonInProgress()) {
            _pendingToolSwitch = 'select';
            document.getElementById('tool-switch-modal').classList.remove('hidden');
          } else {
            setMode('select');
          }
        } else {
          requestToolSwitch('draw');
        }
        return;
      }

      if (e.shiftKey && (e.key === 'E' || e.key === 'e') && cellLocked) {
        e.preventDefault();
        if (activeMode === 'edit') {
          setMode('select');
        } else {
          requestToolSwitch('edit');
        }
        return;
      }

      if (e.shiftKey && (e.key === 'D' || e.key === 'd') && cellLocked) {
        e.preventDefault();
        if (activeMode === 'delete') {
          setMode('select');
        } else {
          requestToolSwitch('delete');
        }
        return;
      }

      if (e.shiftKey && (e.key === 'H' || e.key === 'h') && cellLocked) {
        e.preventDefault();
        if (activeMode === 'hole') {
          setMode('select');
        } else {
          requestToolSwitch('hole');
        }
        return;
      }

      if (e.shiftKey && (e.key === 'S' || e.key === 's')) {
        if (e.repeat) return;
        e.preventDefault();
        const svBtn = document.getElementById('tool-streetview');
        if (svBtn && !svBtn.disabled) svBtn.click();
        return;
      }

      if ((e.key === 'v' || e.key === 'V') && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
        if (activeMode === 'draw' && manualDrawState && _lastMouseLatLng) {
          e.preventDefault();
          manualDrawState.addVertex(_lastMouseLatLng);
          if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
            LeucenaApp.logEvent('hotkey_vertex', LeucenaApp.getSelectedCellId(), null, { lat: _lastMouseLatLng.lat(), lng: _lastMouseLatLng.lng(), count: manualDrawState.vertices.length });
          }
          _syncToolbarExtras();
          return;
        }
        if (activeMode === 'hole') {
          e.preventDefault();
          if (manualHoleState && _lastMouseLatLng) {
            manualHoleState.addVertex(_lastMouseLatLng);
            const _map = typeof LeucenaMap !== 'undefined' ? LeucenaMap.getMap() : null;
            if (_map) _forceCrosshair(_map);
            if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
              LeucenaApp.logEvent('hotkey_hole_vertex', LeucenaApp.getSelectedCellId(), manualHoleState.targetId, { lat: _lastMouseLatLng.lat(), lng: _lastMouseLatLng.lng(), count: manualHoleState.vertices.length });
            }
            _syncToolbarExtras();
          } else {
            LeucenaApp.showToast(LeucenaI18n.t('toast.holeSelectMask'), 'info');
            if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
              LeucenaApp.logEvent('hotkey_v_no_target', LeucenaApp.getSelectedCellId(), null, { mode: activeMode });
            }
          }
          return;
        }
        if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent && cellLocked) {
          LeucenaApp.logEvent('hotkey_v_ignored', LeucenaApp.getSelectedCellId(), null, { mode: activeMode, hasDrawState: !!manualDrawState, hasHoleState: !!manualHoleState, hasMousePos: !!_lastMouseLatLng });
        }
        return;
      }

      if (e.key === 'Enter') {
        const deleteModal = document.getElementById('delete-warn-modal');
        if (deleteModal && !deleteModal.classList.contains('hidden')) {
          e.preventDefault();
          document.getElementById('delete-warn-ok').click();
          return;
        }
        if (activeMode === 'draw' && manualDrawState) {
          e.preventDefault();
          if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
            LeucenaApp.logEvent('hotkey_finish_draw', LeucenaApp.getSelectedCellId(), null, { vertices: manualDrawState.vertices.length });
          }
          completeManualDraw();
          return;
        }
        if (activeMode === 'hole' && manualHoleState) {
          e.preventDefault();
          completeManualHole();
          return;
        }
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && activeMode === 'delete' && _pendingDeleteId) {
        e.preventDefault();
        if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
          LeucenaApp.logEvent('hotkey_confirm_delete', LeucenaApp.getSelectedCellId(), _pendingDeleteId, null);
        }
        const id = _pendingDeleteId;
        clearPendingDelete();
        deletePolygon(id);
        return;
      }

      if (e.key === 'Escape' && activeMode === 'hole' && manualHoleState) {
        e.preventDefault();
        if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
          LeucenaApp.logEvent('hole_finish_escape', LeucenaApp.getSelectedCellId(), holeTargetId, {
            vertices: manualHoleState.vertices.length
          });
        }
        cleanupManualHole();
        clearHoleTarget();
        setMode('select');
        return;
      }

      if (e.key === 'Escape' && activeMode === 'delete' && _pendingDeleteId) {
        e.preventDefault();
        if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
          LeucenaApp.logEvent('hotkey_cancel_delete', LeucenaApp.getSelectedCellId(), _pendingDeleteId, null);
        }
        clearPendingDelete();
        return;
      }

      if (!(e.key === 'z' && (e.ctrlKey || e.metaKey))) return;

      if (activeMode === 'draw' && manualDrawState) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
          LeucenaApp.logEvent('hotkey_undo_vertex', LeucenaApp.getSelectedCellId(), null, { remaining: manualDrawState.vertices.length - 1 });
        }
        undoDrawVertex();
      } else if (activeMode === 'hole' && manualHoleState) {
        e.preventDefault();
        e.stopPropagation();
        manualHoleState.removeLastVertex();
        _syncToolbarExtras();
      } else if (activeMode === 'delete' && deleteUndoStack.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        undoDeletePolygon();
      } else if (activeMode === 'edit' && editUndoStack.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        undoEditPolygon();
      }
    });
  }

  async function loadAllPolygons() {
    try {
      const res = await fetch('/api/polygons');
      const fc = await res.json();
      for (const feature of fc.features) {
        renderPolygon(feature.properties.id, feature.geometry, feature.properties, false);
      }
      if (typeof LeucenaMap !== 'undefined' && LeucenaMap.updateFilterCounts) LeucenaMap.updateFilterCounts();
    } catch (e) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.polyLoadFail'), 'error');
    }
  }

  function geojsonRingsToPaths(coordinates) {
    return coordinates.map(ring => {
      const len = ring.length;
      const isClosed = len > 1 && ring[0][0] === ring[len - 1][0] && ring[0][1] === ring[len - 1][1];
      const pts = isClosed ? ring.slice(0, -1) : ring;
      return pts.map(c => ({ lat: c[1], lng: c[0] }));
    });
  }

  function pathsToGeoJSONCoords(gmapsPoly) {
    const paths = gmapsPoly.getPaths();
    const coordinates = [];
    for (let i = 0; i < paths.getLength(); i++) {
      const ring = [];
      paths.getAt(i).forEach(p => ring.push([p.lng(), p.lat()]));
      if (ring.length > 0) {
        ring.push(ring[0]);
      }
      coordinates.push(ring);
    }
    return coordinates;
  }

  function renderPolygon(id, geometry, props, editable) { // Polygon + bounds for culling; click routes delete/edit/hole by activeMode
    let prevQcFocused = false;
    if (drawnPolygons[id]) {
      prevQcFocused = !!drawnPolygons[id]._qcFocused;
      drawnPolygons[id].gmapsPoly.setMap(null);
      if (drawnPolygons[id].areaLabel) drawnPolygons[id].areaLabel.setMap(null);
    }

    const map = LeucenaMap.getMap();
    const paths = geojsonRingsToPaths(geometry.coordinates);
    const creatorRole = props.created_by_role || 'contributor';
    const qcStatus = props.qc_status || 'unreviewed';
    const style = getPolyStyle(creatorRole, qcStatus);
    const currentState = typeof LeucenaMap.getCurrentState === 'function' ? LeucenaMap.getCurrentState() : null;
    const isOverview = !currentState || currentState === 'WORLD';
    const visible = !isOverview && LeucenaMap.getShowPolygons() && shouldShowPoly(creatorRole, qcStatus);

    const poly = new google.maps.Polygon({
      paths: paths,
      ...style,
      clickable: _shouldPolygonsBeClickable(),
      editable: editable,
      draggable: false,
      map: visible ? map : null,
      zIndex: 10
    });

    // Clickable polygons capture mousemove from the map; keep _lastMouseLatLng in sync
    poly.addListener('mousemove', (e) => { _lastMouseLatLng = e.latLng; });
    poly.addListener('click', (e) => {
      // Street View coverage clicks often land on a polygon overlay; forward
      // them so the admin can open a panorama even when standing on a mask.
      if (typeof LeucenaStreetView !== 'undefined' && LeucenaStreetView.isActive
          && LeucenaStreetView.isActive() && e.latLng) {
        LeucenaStreetView.showAt(e.latLng);
        return;
      }
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logInputTrace) {
        LeucenaApp.logInputTrace('polygon_click', {
          polyId: id, activeMode,
          lat: e.latLng.lat(), lng: e.latLng.lng()
        });
      }
      // Always-on, low-volume diagnostic. Wrapped in _safeLog so a buggy
      // field can't ever abort the rest of the click handler (which is what
      // happened when the first version called .getClickable(), a method
      // Marker has but Polygon does NOT — TypeError was killing the flow
      // before selectHoleTarget could run).
      if (activeMode === 'hole' || activeMode === 'edit' || activeMode === 'delete') {
        _safeLog('polygon_click_received', LeucenaApp.getSelectedCellId(), id, () => ({
          activeMode,
          holeTargetId,
          hasManualHole: !!manualHoleState,
          clickable: drawnPolygons[id] && drawnPolygons[id].gmapsPoly.get('clickable') !== false,
          editable: drawnPolygons[id] && drawnPolygons[id].gmapsPoly.getEditable(),
          ..._cellLogCtx()
        }));
      }
      if (activeMode === 'delete') {
        selectForDeletion(id);
      } else if (activeMode === 'edit') {
        toggleEditPolygon(id);
      } else if (activeMode === 'hole') {
        // When drawing a hole on the QC-focused polygon, the admin often
        // clicks *inside* the mask. Those clicks hit the polygon overlay
        // first — they never reach map.addListener('click'), so no vertex
        // was ever added. Worse: selectHoleTarget() requires a cell lock
        // and would toast-fail for admins in QC, leaving the flow "broken".
        // If we're already in manualHoleState for this mask, add the hole
        // vertex from the polygon click (same as the map click handler).
        if (holeTargetId === id && manualHoleState && manualHoleState.targetId === id && e.latLng) {
          _safeLog('hole_vertex_click_poly', LeucenaApp.getSelectedCellId(), id, () => ({
            lat: e.latLng.lat(), lng: e.latLng.lng(),
            clickable: drawnPolygons[id] && drawnPolygons[id].gmapsPoly.get('clickable') !== false,
            editable: drawnPolygons[id] && drawnPolygons[id].gmapsPoly.getEditable(),
            ..._cellLogCtx()
          }));
          manualHoleState.addVertex(e.latLng);
          _syncToolbarExtras();
          return;
        }
        _safeLog('poly_click_in_hole_mode', LeucenaApp.getSelectedCellId(), id, () => ({
          holeTargetId, manualHole: !!(manualHoleState && manualHoleState.targetId),
          clickable: drawnPolygons[id] && drawnPolygons[id].gmapsPoly.get('clickable') !== false,
          editable: drawnPolygons[id] && drawnPolygons[id].gmapsPoly.getEditable(),
          ..._cellLogCtx()
        }));
        selectHoleTarget(id);
      }
    });

    if (editable) {
      attachPathListeners(id, poly);
    }

    const bnds = new google.maps.LatLngBounds();
    for (const coord of geometry.coordinates[0]) {
      bnds.extend({ lat: coord[1], lng: coord[0] });
    }
    polyBounds[id] = bnds;

    const viewport = map ? map.getBounds() : null;
    const inView = !viewport || viewport.intersects(bnds);
    const show = visible && inView;

    if (!show) poly.setMap(null);

    const areaHa = props.area_ha != null ? props.area_ha : calcAreaHa(geometry);
    const showLabel = show && _areaLabelsVisible;
    const areaLabel = createAreaLabel(geometry, areaHa, showLabel ? map : null);
    drawnPolygons[id] = { gmapsPoly: poly, areaLabel, data: { id, ...props, geometry } };
    if (prevQcFocused) {
      drawnPolygons[id]._qcFocused = true;
      poly.setOptions(POLY_STYLE_QC_FOCUS);
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('polygon_render_preserve_qc_focus', props.grid_cell_id || null, id, null);
      }
    }
  }

  const pathListenerMap = {};
  let editUndoGuard = false;

  function attachPathListeners(id, poly) { // Undo snapshot on first change per gesture; debounced PUT after 150ms idle
    detachPathListeners(id);
    let gestureTimer = null;
    const gmapListeners = [];

    const onPathChange = () => {
      if (editUndoGuard) return;
      _editModified = true;
      if (gestureTimer === null) {
        const entry = drawnPolygons[id];
        if (entry && entry._lastGeometry) {
          editUndoStack.push({ id, geometry: JSON.parse(JSON.stringify(entry._lastGeometry)) });
        }
      }
      const entry = drawnPolygons[id];
      if (entry) {
        const geom = { type: 'Polygon', coordinates: pathsToGeoJSONCoords(poly) };
        const ha = calcAreaHa(geom);
        if (entry.areaLabel) {
          entry.areaLabel.updateText(formatAreaLabel(ha));
          entry.areaLabel.updatePosition(polygonCentroid(geom));
        }
        if (entry._qcFocused && typeof LeucenaQC !== 'undefined' && LeucenaQC.refreshPanelLiveArea) {
          LeucenaQC.refreshPanelLiveArea(id, ha);
        }
      }
      clearTimeout(gestureTimer);
      gestureTimer = setTimeout(() => {
        gestureTimer = null;
        if (editUndoGuard) return;
        savePolygonGeometry(id, poly);
        const e = drawnPolygons[id];
        if (e) {
          e._lastGeometry = { type: 'Polygon', coordinates: pathsToGeoJSONCoords(poly) };
        }
      }, 150);
    };

    const paths = poly.getPaths();
    for (let i = 0; i < paths.getLength(); i++) {
      gmapListeners.push(google.maps.event.addListener(paths.getAt(i), 'set_at', onPathChange));
      gmapListeners.push(google.maps.event.addListener(paths.getAt(i), 'insert_at', onPathChange));
      // remove_at fires when removeAt() is called programatically (e.g. our
      // "Remover Vértice" tool) or via Google Maps' native right-click on a
      // vertex. Without this listener auto-save would miss vertex removals.
      gmapListeners.push(google.maps.event.addListener(paths.getAt(i), 'remove_at', onPathChange));
    }
    pathListenerMap[id] = { gmapListeners, gestureTimerRef: () => gestureTimer, clearGesture: () => { clearTimeout(gestureTimer); gestureTimer = null; } };
  }

  function detachPathListeners(id) {
    const data = pathListenerMap[id];
    if (!data) return;
    data.gmapListeners.forEach(l => google.maps.event.removeListener(l));
    data.clearGesture();
    delete pathListenerMap[id];
  }

  /**
   * Força o disparo imediato de um auto-save pendente para o polígono dado.
   * Usado no QC mode antes de mudar de polígono ou sair: a janela de 150ms
   * do debounce em attachPathListeners pode engolir uma edição feita logo
   * antes do clique em Next/Esc, e essa função fecha esse buraco.
   * Retorna true se algo foi salvo.
   */
  function flushPendingPolygonSave(id) {
    const data = pathListenerMap[id];
    const entry = drawnPolygons[id];
    if (!entry) return false;
    const hasPending = !!(data && data.gestureTimerRef && data.gestureTimerRef());
    const live = pathsToGeoJSONCoords(entry.gmapsPoly);
    const last = entry._lastGeometry && entry._lastGeometry.coordinates;
    const changed = !last || JSON.stringify(live) !== JSON.stringify(last);
    if (!hasPending && !changed) return false;
    if (data) data.clearGesture();
    savePolygonGeometry(id, entry.gmapsPoly);
    entry._lastGeometry = { type: 'Polygon', coordinates: JSON.parse(JSON.stringify(live)) };
    return true;
  }

  function isPolygonInProgress() {
    return activeMode === 'draw' && manualDrawState && manualDrawState.vertices.length > 0;
  }

  // Prompt the "unfinished polygon" safety modal from an external caller (e.g. point-insertion
  // toggle, sidebar actions). If no polygon is in progress, onProceed() runs immediately.
  // onCancel (optional) fires when the user picks "continue drawing" so the caller can roll
  // back its UI (e.g. uncheck a toggle it optimistically turned on).
  function confirmAbandonDraw(onProceed, onCancel) {
    if (!isPolygonInProgress()) {
      if (typeof onProceed === 'function') onProceed();
      return;
    }
    _pendingAfterConfirm = {
      onProceed: typeof onProceed === 'function' ? onProceed : null,
      onCancel: typeof onCancel === 'function' ? onCancel : null,
    };
    document.getElementById('tool-switch-modal').classList.remove('hidden');
  }

  function requestToolSwitch(targetMode) { // in-progress polygon opens safety modal instead of discarding work
    if (isPolygonInProgress()) {
      _pendingToolSwitch = targetMode;
      document.getElementById('tool-switch-modal').classList.remove('hidden');
      return;
    }
    if (targetMode === 'delete') {
      showDeleteWarningModal();
    } else {
      setMode(targetMode);
    }
  }

  function setupToolbar() {
    const selectBtn = document.getElementById('tool-select');
    if (selectBtn) {
      selectBtn.addEventListener('click', () => {
        if (activeMode === 'select') return;
        requestToolSwitch('select');
      });
    }
    document.getElementById('tool-draw').addEventListener('click', () => {
      if (activeMode === 'draw') { setMode('select'); return; }
      requestToolSwitch('draw');
    });
    document.getElementById('tool-edit').addEventListener('click', () => {
      if (activeMode === 'edit') { setMode('select'); return; }
      requestToolSwitch('edit');
    });
    document.getElementById('tool-delete').addEventListener('click', () => {
      if (activeMode === 'delete') { setMode('select'); return; }
      requestToolSwitch('delete');
    });
    document.getElementById('tool-hole').addEventListener('click', () => {
      if (activeMode === 'hole') { setMode('select'); return; }
      requestToolSwitch('hole');
    });

    document.getElementById('delete-warn-ok').addEventListener('click', () => {
      document.getElementById('delete-warn-modal').classList.add('hidden');
      setMode('delete');
    });
    document.getElementById('delete-warn-cancel').addEventListener('click', () => {
      document.getElementById('delete-warn-modal').classList.add('hidden');
    });

    document.getElementById('tool-switch-cancel-draw').addEventListener('click', () => {
      const target = _pendingToolSwitch;
      const ext = _pendingAfterConfirm;
      _pendingToolSwitch = null;
      _pendingAfterConfirm = null;
      document.getElementById('tool-switch-modal').classList.add('hidden');
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('tool_switch_cancel_draw', LeucenaApp.getSelectedCellId(), null, { target: target || (ext ? 'external' : null) });
      }
      cleanupManualDraw();
      if (ext) { if (ext.onProceed) ext.onProceed(); return; }
      if (target === 'delete') {
        showDeleteWarningModal();
      } else {
        setMode(target || 'select');
      }
    });
    document.getElementById('tool-switch-finish-draw').addEventListener('click', () => {
      const target = _pendingToolSwitch;
      const ext = _pendingAfterConfirm;
      _pendingToolSwitch = null;
      _pendingAfterConfirm = null;
      document.getElementById('tool-switch-modal').classList.add('hidden');
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('tool_switch_finish_draw', LeucenaApp.getSelectedCellId(), null, { target: target || (ext ? 'external' : null) });
      }
      _suppressDrawRestart = true;
      completeManualDraw().then(() => {
        _suppressDrawRestart = false;
        if (ext) { if (ext.onProceed) ext.onProceed(); return; }
        if (target === 'delete') {
          showDeleteWarningModal();
        } else {
          setMode(target || 'select');
        }
      });
    });
    document.getElementById('tool-switch-continue').addEventListener('click', () => {
      const ext = _pendingAfterConfirm;
      _pendingToolSwitch = null;
      _pendingAfterConfirm = null;
      document.getElementById('tool-switch-modal').classList.add('hidden');
      if (ext && ext.onCancel) ext.onCancel();
    });

    document.getElementById('tool-undo').addEventListener('click', () => {
      if (activeMode === 'draw' && manualDrawState) {
        if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
          LeucenaApp.logEvent('touch_undo_vertex', LeucenaApp.getSelectedCellId(), null, { remaining: manualDrawState.vertices.length - 1 });
        }
        undoDrawVertex();
      } else if (activeMode === 'hole' && manualHoleState) {
        manualHoleState.removeLastVertex();
      } else if (activeMode === 'delete' && deleteUndoStack.length > 0) {
        undoDeletePolygon();
      } else if (activeMode === 'edit' && editUndoStack.length > 0) {
        undoEditPolygon();
      }
      _syncToolbarExtras();
    });

    document.getElementById('tool-finish-draw').addEventListener('click', () => {
      if (activeMode === 'draw' && manualDrawState) {
        if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
          LeucenaApp.logEvent('touch_finish_draw', LeucenaApp.getSelectedCellId(), null, { vertices: manualDrawState.vertices.length });
        }
        completeManualDraw();
      } else if (activeMode === 'hole' && manualHoleState) {
        completeManualHole();
      }
    });
  }

  function showDeleteWarningModal() {
    if (!_hasDeletablePolygonsInLockedCell()) {
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.showToast) {
        LeucenaApp.showToast(LeucenaI18n.t('toast.deleteNoPolygons'), 'info');
      }
      return;
    }
    document.getElementById('delete-warn-modal').classList.remove('hidden');
  }

  // Street View is toggled from streetview.js; setMode() clears .active on every .tool-btn
  // and .edit-tool-btn (including the floating SV control). Re-apply both toolbar buttons
  // whenever the internal SV "active" flag is true so Shift+S / draw→select / tool switches
  // never leave SV coverage on with a visually "off" control.
  function syncStreetViewToolbarActive() {
    const on = typeof LeucenaStreetView !== 'undefined' && LeucenaStreetView.isActive && LeucenaStreetView.isActive();
    const main = document.getElementById('tool-streetview');
    const float = document.getElementById('tool-streetview-float');
    const qcBtn = document.getElementById('qc-panel-streetview');
    if (main) main.classList.toggle('active', !!on);
    if (float) float.classList.toggle('active', !!on);
    if (qcBtn) {
      qcBtn.classList.toggle('active', !!on);
      qcBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  // Edit only makes sense if the locked cell has at least one polygon the user can edit.
  // Without this guard, clicking "edit" looked broken: the button stayed toggled, the cursor
  // never engaged, and clicks on the map did nothing.
  function _hasEditablePolygonsInLockedCell() {
    if (typeof LeucenaApp === 'undefined') return false;
    const cellId = LeucenaApp.getSelectedCellId && LeucenaApp.getSelectedCellId();
    const cellData = LeucenaApp.getSelectedCellData && LeucenaApp.getSelectedCellData();
    const username = LeucenaApp.getUsername && LeucenaApp.getUsername();
    if (!cellId || !cellData || cellData.locked_by !== username) return false;
    for (const entry of Object.values(drawnPolygons)) {
      if (entry.data.grid_cell_id !== cellId) continue;
      if (canEditPolygon(entry)) return true;
    }
    return false;
  }

  function _hasDeletablePolygonsInLockedCell() {
    if (typeof LeucenaApp === 'undefined') return false;
    const cellId = LeucenaApp.getSelectedCellId && LeucenaApp.getSelectedCellId();
    const cellData = LeucenaApp.getSelectedCellData && LeucenaApp.getSelectedCellData();
    const username = LeucenaApp.getUsername && LeucenaApp.getUsername();
    if (!cellId || !cellData || cellData.locked_by !== username) return false;
    for (const entry of Object.values(drawnPolygons)) {
      if (entry.data.grid_cell_id !== cellId) continue;
      if (canDeletePolygon(entry)) return true;
    }
    return false;
  }

  function setMode(mode) {
    if (mode === 'delete' && !_hasDeletablePolygonsInLockedCell()) {
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.showToast) {
        LeucenaApp.showToast(LeucenaI18n.t('toast.deleteNoPolygons'), 'info');
      }
      mode = 'select';
    }
    if (mode === 'edit' && !_hasEditablePolygonsInLockedCell()) {
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.showToast) {
        LeucenaApp.showToast(LeucenaI18n.t('toast.editNoPolygons'), 'info');
      }
      mode = 'select';
    }
    const prevMode = activeMode;
    activeMode = mode;

    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.isPointModeActive && LeucenaApp.isPointModeActive()) {
      if (LeucenaApp.setInsertionMode) LeucenaApp.setInsertionMode(false);
      if (LeucenaApp.setDeletionMode) LeucenaApp.setDeletionMode(false);
    }

    if (prevMode !== mode && typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
      LeucenaApp.logEvent('tool_switch', LeucenaApp.getSelectedCellId(), null, { from: prevMode, to: mode });
    }

    var activityMap = { draw: 'drawing', delete: 'deleting_poly', edit: 'editing_poly', hole: 'drawing_hole' };
    if (typeof LeucenaCollab !== 'undefined' && LeucenaCollab.notifyActivity) {
      LeucenaCollab.notifyActivity(activityMap[mode] || null);
    }

    if (typeof LeucenaMap !== 'undefined' && LeucenaMap.deselectPoint) {
      LeucenaMap.deselectPoint();
    }

    deleteUndoStack.length = 0;
    editUndoStack.length = 0;
    _editModified = false;
    clearPendingDelete();
    cleanupManualDraw();
    cleanupManualHole();
    updateToolBadge(mode);

    document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.edit-tool-btn').forEach(b => b.classList.remove('active'));

    const btnMap = { select: 'tool-select', draw: 'tool-draw', edit: 'tool-edit', delete: 'tool-delete', hole: 'tool-hole' };
    const activeBtn = document.getElementById(btnMap[mode]);
    if (activeBtn) activeBtn.classList.add('active');

    syncStreetViewToolbarActive();

    if (drawingManager) {
      drawingManager.setMap(null);
      drawingManager = null;
    }

    clearHoleTarget();
    makeAllNonEditable();

    // Re-sync polygon clickability for the target mode: clickable only when a
    // tool actively targets polygon masks (edit/delete/hole in a locked cell, or
    // QC review), and non-clickable otherwise so clicks pass through to grid
    // cells, point insertion/deletion, and map selection.
    syncClickable();

    const map = typeof LeucenaMap !== 'undefined' ? LeucenaMap.getMap() : null;
    if (mode === 'draw') {
      startDrawing();
      if (map) _forceCrosshair(map);
    } else {
      if (map) _clearCrosshair(map);
      if (mode === 'edit') {
        makeAllEditableInCell();
      } else if (mode === 'hole') {
        LeucenaMap.setGridClickable(false);
        LeucenaApp.showToast(LeucenaI18n.t('toast.holeSelectMask'), 'info');
        _safeLog('hole_mode_ready', LeucenaApp.getSelectedCellId(), null, () => ({
          polygonsClickable: _polygonsClickableSnapshot(),
          ..._cellLogCtx()
        }));
      }
    }
    // Skip QC refocus while Street View owns map clicks — otherwise the
    // focused polygon becomes editable again and swallows coverage-line clicks.
    const svOn = typeof LeucenaStreetView !== 'undefined' && LeucenaStreetView.isActive
      && LeucenaStreetView.isActive();
    if (!svOn && mode !== 'draw' && mode !== 'hole' && mode !== 'delete') {
      if (typeof LeucenaQC !== 'undefined' && LeucenaQC.refocusCurrentPolygonIfReview) {
        LeucenaQC.refocusCurrentPolygonIfReview();
      }
    }
    _syncToolbarExtras();
  }

  function makeAllEditableInCell() {
    const cellId = LeucenaApp.getSelectedCellId();
    const cellData = LeucenaApp.getSelectedCellData();
    const username = LeucenaApp.getUsername();
    if (!cellId || !cellData || cellData.locked_by !== username) return;

    for (const [id, entry] of Object.entries(drawnPolygons)) {
      if (entry.data.grid_cell_id !== cellId) continue;
      if (!canEditPolygon(entry)) continue;
      entry.gmapsPoly.setEditable(true);
      const coords = pathsToGeoJSONCoords(entry.gmapsPoly);
      entry._lastGeometry = { type: 'Polygon', coordinates: JSON.parse(JSON.stringify(coords)) };
      attachPathListeners(id, entry.gmapsPoly);
    }
  }

  function selectHoleTarget(id) {
    const entry = drawnPolygons[id];
    if (!entry) {
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('hole_target_missing', LeucenaApp.getSelectedCellId(), id, _cellLogCtx());
      }
      return;
    }

    if (!canEditPolygon(entry)) {
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('hole_target_blocked_owner', LeucenaApp.getSelectedCellId(), id, {
          createdBy: entry.data.created_by, ..._cellLogCtx()
        });
      }
      LeucenaApp.showToast(LeucenaI18n.t('toast.polyBelongs', entry.data.created_by), 'warning');
      return;
    }

    const cellId = entry.data.grid_cell_id;
    const selectedCell = LeucenaApp.getSelectedCellId();
    const cellData = LeucenaApp.getSelectedCellData();
    if (cellId !== selectedCell || !cellData || cellData.locked_by !== LeucenaApp.getUsername()) {
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('hole_target_blocked_lock', selectedCell, id, {
          polyCellId: cellId, holdsLock: !!(cellData && cellData.locked_by === LeucenaApp.getUsername()),
          ..._cellLogCtx()
        });
      }
      LeucenaApp.showToast(LeucenaI18n.t('toast.lockCellToEdit'), 'warning');
      return;
    }

    clearHoleTarget();
    holeTargetId = id;
    entry.gmapsPoly.setOptions(HOLE_HIGHLIGHT);
    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
      LeucenaApp.logEvent('hole_target_selected', LeucenaApp.getSelectedCellId(), id, null);
    }
    LeucenaApp.showToast(LeucenaI18n.t('toast.holeDrawNow'), 'info');
    startHoleDrawing(id);
  }

  function clearHoleTarget() {
    if (holeTargetId && drawnPolygons[holeTargetId]) {
      const entry = drawnPolygons[holeTargetId];
      if (entry._qcFocused) {
        entry.gmapsPoly.setOptions(POLY_STYLE_QC_FOCUS);
      } else {
        const crole = entry.data.created_by_role || 'contributor';
        const qcStatus = entry.data.qc_status || 'unreviewed';
        entry.gmapsPoly.setOptions(getPolyStyle(crole, qcStatus));
      }
    }
    holeTargetId = null;
  }

  function cleanupManualHole() {
    LeucenaMap.setGridClickable(true);
    if (!manualHoleState) return;
    const s = manualHoleState;
    const mouseMoves = s.getMouseMoveCount ? s.getMouseMoveCount() : -1;
    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
      LeucenaApp.logEvent('hole_cleanup', LeucenaApp.getSelectedCellId(), s.targetId, {
        vertices: s.vertices.length, mouseMoves,
        ..._cellLogCtx()
      });
    }
    s.vertexMarkers.forEach(m => m.setMap(null));
    s.previewPoly.setMap(null);
    s.guideLine.setMap(null);
    google.maps.event.removeListener(s.clickListener);
    google.maps.event.removeListener(s.moveListener);
    google.maps.event.removeListener(s.dblClickListener);
    google.maps.event.removeListener(s.rightClickListener);
    const map = LeucenaMap.getMap();
    if (map && s.contextMenuHandler) {
      map.getDiv().removeEventListener('contextmenu', s.contextMenuHandler);
    }
    if (map) {
      _clearCrosshair(map);
      map.setOptions({ disableDoubleClickZoom: false });
    }
    manualHoleState = null;
    syncClickable();
  }

  function _forceCrosshair(map) {
    map.setOptions({ draggableCursor: 'crosshair' });
    const div = map.getDiv();
    if (div) div.classList.add('map-crosshair-mode');
    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
      LeucenaApp.logEvent('cursor_set', LeucenaApp.getSelectedCellId(), null, { cursor: 'crosshair', mode: activeMode });
    }
  }

  function _clearCrosshair(map) {
    map.setOptions({ draggableCursor: null });
    const div = map.getDiv();
    if (div) div.classList.remove('map-crosshair-mode');
  }

  // Manual vertex-by-vertex hole drawing (mirrors startDrawing but saves as inner ring)
  function startHoleDrawing(targetId) {
    cleanupManualHole();
    setClickable(false);
    LeucenaMap.setGridClickable(false);
    const map = LeucenaMap.getMap();
    map.setOptions({ disableDoubleClickZoom: true });
    _forceCrosshair(map);

    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
      LeucenaApp.logEvent('hole_draw_start', LeucenaApp.getSelectedCellId(), targetId, {
        gridClickable: false, polyClickable: false, hasMousePos: !!_lastMouseLatLng,
        ..._cellLogCtx()
      });
    }

    const vertices = [];
    const vertexMarkers = [];

    const previewPoly = new google.maps.Polygon({
      paths: [],
      strokeColor: '#ef4444', strokeOpacity: 0.9, strokeWeight: 2,
      fillColor: '#ef4444', fillOpacity: 0.20,
      editable: false, clickable: false, zIndex: 15, map: map
    });

    const guideLine = new google.maps.Polyline({
      path: [], strokeColor: '#ef4444', strokeOpacity: 0.5, strokeWeight: 1.5,
      map: map, clickable: false, zIndex: 16
    });

    function updatePreview() { previewPoly.setPath(vertices); }

    function addVertex(latLng) {
      vertices.push(latLng);
      updatePreview();
      vertexMarkers.push(new google.maps.Marker({
        position: latLng, map: map,
        icon: { path: google.maps.SymbolPath.CIRCLE, scale: 5, fillColor: '#ef4444', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 1.5 },
        clickable: false, zIndex: 17
      }));
    }

    function removeLastVertex() {
      if (!vertices.length) return;
      vertices.pop();
      if (vertexMarkers.length) vertexMarkers.pop().setMap(null);
      updatePreview();
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('hole_vertex_undo', LeucenaApp.getSelectedCellId(), targetId, {
          remaining: vertices.length,
          ..._cellLogCtx()
        });
      }
    }

    const clickListener = map.addListener('click', (e) => {
      if (activeMode !== 'hole' || !manualHoleState) return;
      addVertex(e.latLng);
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('hole_vertex_click', LeucenaApp.getSelectedCellId(), targetId, {
          lat: e.latLng.lat(), lng: e.latLng.lng(), count: vertices.length,
          ..._cellLogCtx()
        });
      }
      _syncToolbarExtras();
    });

    let _holeMouseMoveCount = 0;
    const moveListener = map.addListener('mousemove', (e) => {
      _lastMouseLatLng = e.latLng;
      _holeMouseMoveCount++;
      guideLine.setPath(vertices.length ? [vertices[vertices.length - 1], e.latLng] : []);
    });

    const dblClickListener = map.addListener('dblclick', () => {
      if (activeMode !== 'hole' || !manualHoleState) return;
      // dblclick = "I'm done". The 2nd physical click of the dblclick already
      // fired our 'click' listener and added a duplicate vertex, so we must pop
      // it before completing. Therefore we can ONLY auto-finish when popping
      // still leaves >=3 unique vertices — i.e. vertices.length >= 4.
      // Earlier versions used `< 3`, which still aborted the draw at exactly 3
      // vertices (pop → 2 → completeManualHole fails → tool falls back to
      // 'select'), making the hole tool look "broken" after 3 quick clicks
      // both in cell editing and in QC review.
      if (vertices.length < 4) {
        if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
          LeucenaApp.logEvent('hole_dblclick_ignored', LeucenaApp.getSelectedCellId(), targetId, {
            vertices: vertices.length, reason: 'need_>=4_to_pop_and_complete',
            ..._cellLogCtx()
          });
        }
        return;
      }
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('hole_finish_dblclick', LeucenaApp.getSelectedCellId(), targetId, {
          vertices: vertices.length, mouseMoves: _holeMouseMoveCount,
          ..._cellLogCtx()
        });
      }
      removeLastVertex();
      completeManualHole();
    });

    const rightClickListener = map.addListener('rightclick', () => {
      if (activeMode !== 'hole' || !manualHoleState) return;
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('hole_finish_rightclick', LeucenaApp.getSelectedCellId(), targetId, {
          vertices: vertices.length, mouseMoves: _holeMouseMoveCount,
          ..._cellLogCtx()
        });
      }
      if (vertices.length >= 3) completeManualHole();
    });

    const mapDiv = map.getDiv();
    const contextMenuHandler = (e) => {
      if (activeMode !== 'hole' || !manualHoleState) return;
      e.preventDefault();
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('hole_finish_contextmenu', LeucenaApp.getSelectedCellId(), targetId, {
          vertices: vertices.length, mouseMoves: _holeMouseMoveCount,
          ..._cellLogCtx()
        });
      }
      if (vertices.length >= 3) completeManualHole();
    };
    mapDiv.addEventListener('contextmenu', contextMenuHandler);

    manualHoleState = {
      targetId, vertices, vertexMarkers, previewPoly, guideLine,
      clickListener, moveListener, dblClickListener, rightClickListener,
      contextMenuHandler,
      addVertex, removeLastVertex,
      getMouseMoveCount: () => _holeMouseMoveCount
    };
  }

  async function completeManualHole() {
    if (!manualHoleState) return;
    const { targetId, vertices } = manualHoleState;
    const mouseMoves = manualHoleState.getMouseMoveCount ? manualHoleState.getMouseMoveCount() : -1;

    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
      LeucenaApp.logEvent('hole_complete_start', LeucenaApp.getSelectedCellId(), targetId, {
        vertices: vertices.length, mouseMoves,
        ..._cellLogCtx()
      });
    }

    const vertexCoords = vertices.map(p => [p.lng(), p.lat()]);
    cleanupManualHole();
    clearHoleTarget();

    if (vertexCoords.length < 3) {
      if (vertexCoords.length > 0) LeucenaApp.showToast(LeucenaI18n.t('toast.min3Vertices'), 'warning');
      setMode('select');
      return;
    }

    const entry = drawnPolygons[targetId];
    if (!entry) { setMode('select'); return; }

    const holeRing = [...vertexCoords, vertexCoords[0]];

    const currentCoords = pathsToGeoJSONCoords(entry.gmapsPoly);

    // Every hole vertex must be inside the outer ring AND outside all existing holes
    const outerRing = currentCoords[0];
    const existingHoles = currentCoords.slice(1);
    for (const [lng, lat] of vertexCoords) {
      if (!pointInRing(lng, lat, outerRing)) {
        LeucenaApp.showToast(LeucenaI18n.t('toast.holeOutsidePoly'), 'warning');
        setMode('select');
        return;
      }
      for (const hole of existingHoles) {
        if (pointInRing(lng, lat, hole)) {
          LeucenaApp.showToast(LeucenaI18n.t('toast.holeInsideHole'), 'warning');
          setMode('select');
          return;
        }
      }
    }

    currentCoords.push(holeRing);
    const newGeometry = { type: 'Polygon', coordinates: currentCoords };

    try {
      const res = await fetch(`/api/polygons/${targetId}`, {
        method: 'PUT',
        headers: LeucenaApp.authHeaders(),
        body: JSON.stringify({ geometry: newGeometry })
      });
      if (!res.ok) {
        const err = await res.json();
        LeucenaApp.showToast(err.error, 'error');
        setMode('select');
        return;
      }
      const holeResult = await res.json();
      entry.data.geometry = newGeometry;
      const haSaved = holeResult.area_ha != null ? Number(holeResult.area_ha) : calcAreaHa(newGeometry);
      entry.data.area_ha = haSaved;
      if (typeof LeucenaQC !== 'undefined' && LeucenaQC.syncSavedAreaAfterGeometryPut) {
        LeucenaQC.syncSavedAreaAfterGeometryPut(targetId, haSaved);
      }
      renderPolygon(targetId, newGeometry, entry.data, false);
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('hole_create', entry.data.grid_cell_id, targetId, { rings: currentCoords.length });
      }
      LeucenaApp.showToast(LeucenaI18n.t('toast.holeCreated'), 'success');
    } catch (e) {
      console.error('completeManualHole error:', e);
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('hole_complete_error', LeucenaApp.getSelectedCellId(), targetId, {
          error: e.message || String(e), vertices: vertexCoords.length
        });
      }
      LeucenaApp.showToast(LeucenaI18n.t('toast.polySaveFail'), 'error');
    }

    setMode('select');
  }

  function showDrawOverlay() {
    const overlay = document.getElementById('draw-instructions-overlay');
    if (!overlay) return;
    const key = _isTouchDevice() ? 'badge.drawTouch' : 'badge.draw';
    overlay.textContent = LeucenaI18n.t(key);
    overlay.classList.remove('hidden');
  }

  function hideDrawOverlay() {
    const overlay = document.getElementById('draw-instructions-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  function startDrawing() {
    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
      LeucenaApp.logEvent('draw_start', LeucenaApp.getSelectedCellId());
    }
    cleanupManualDraw();
    showDrawOverlay();
    const map = LeucenaMap.getMap();
    _forceCrosshair(map);
    const vertices = [];
    const vertexMarkers = [];
    const prevDblClickZoom = map.get('disableDoubleClickZoom');
    map.setOptions({ disableDoubleClickZoom: true });

    LeucenaMap.setGridClickable(false);
    LeucenaDrawing.setClickable(false);

    // Track primary-button mousedown position to detect micro-pans that swallow the click event
    let _drawMouseDownPos = null;
    let _drawMouseDownTime = 0;
    const _drawMouseDownHandler = function (evt) {
      if (evt.button !== 0) return;
      _drawMouseDownPos = { x: evt.clientX, y: evt.clientY };
      _drawMouseDownTime = Date.now();
    };
    const _drawMouseUpHandler = function (evt) {
      if (evt.button !== 0 || !_drawMouseDownPos || activeMode !== 'draw') return;
      const dx = evt.clientX - _drawMouseDownPos.x;
      const dy = evt.clientY - _drawMouseDownPos.y;
      const dt = Date.now() - _drawMouseDownTime;
      // If mouse barely moved (<6px) and was fast (<300ms), treat as a click
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6 && dt < 300) {
        // The Google Maps click event should fire normally; but if it was swallowed
        // by a micro-pan, we add the vertex from the last known mouse position.
        // We use a short timeout: if click fires, it adds the vertex first and we skip.
        const countBefore = vertices.length;
        setTimeout(function () {
          if (manualDrawState && manualDrawState.vertices === vertices
              && vertices.length === countBefore && _lastMouseLatLng && activeMode === 'draw') {
            addVertex(_lastMouseLatLng);
            if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
              LeucenaApp.logEvent('draw_vertex_click', LeucenaApp.getSelectedCellId(), null, { lat: _lastMouseLatLng.lat(), lng: _lastMouseLatLng.lng(), count: vertices.length, recovered: true });
            }
            _syncToolbarExtras();
          }
        }, 60);
      }
      _drawMouseDownPos = null;
    };
    map.getDiv().addEventListener('mousedown', _drawMouseDownHandler);
    map.getDiv().addEventListener('mouseup', _drawMouseUpHandler);

    const previewPoly = new google.maps.Polygon({
      paths: [],
      ...POLY_STYLE_MEMBER,
      editable: false,
      clickable: false,
      zIndex: 10,
      map: map
    });

    const guideLine = new google.maps.Polyline({
      path: [],
      strokeColor: POLY_STYLE_MEMBER.strokeColor,
      strokeOpacity: 0.5,
      strokeWeight: 1.5,
      map: map,
      clickable: false,
      zIndex: 11
    });

    function updatePreview() {
      previewPoly.setPath(vertices);
    }

    function addVertex(latLng) {
      vertices.push(latLng);
      updatePreview();
      const marker = new google.maps.Marker({
        position: latLng,
        map: map,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 5,
          fillColor: '#84cc16',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 1.5
        },
        clickable: false,
        zIndex: 15
      });
      vertexMarkers.push(marker);
    }

    function removeLastVertex() {
      if (vertices.length === 0) return false;
      vertices.pop();
      if (vertexMarkers.length > 0) vertexMarkers.pop().setMap(null);
      updatePreview();
      return true;
    }

    const clickListener = map.addListener('click', (e) => {
      if (activeMode !== 'draw') return;
      addVertex(e.latLng);
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('draw_vertex_click', LeucenaApp.getSelectedCellId(), null, { lat: e.latLng.lat(), lng: e.latLng.lng(), count: vertices.length });
      }
      _syncToolbarExtras();
    });

    const moveListener = map.addListener('mousemove', (e) => {
      _lastMouseLatLng = e.latLng;
      if (vertices.length > 0) {
        guideLine.setPath([vertices[vertices.length - 1], e.latLng]);
      } else {
        guideLine.setPath([]);
      }
    });

    const dblClickListener = map.addListener('dblclick', (e) => {
      if (activeMode !== 'draw' || !manualDrawState) return;
      // The 2nd physical click of a dblclick already added a duplicate vertex,
      // so popping it requires >= 4 vertices to leave at least 3 unique ones.
      // Ignoring < 4 prevents two fast clicks from wiping an in-progress draw.
      if (vertices.length < 4) return;
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('draw_finish_dblclick', LeucenaApp.getSelectedCellId(), null, { vertices: vertices.length });
      }
      removeLastVertex();
      completeManualDraw();
    });

    const rightClickListener = map.addListener('rightclick', (e) => {
      if (activeMode !== 'draw') return;
      if (vertices.length >= 3) {
        if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
          LeucenaApp.logEvent('draw_finish_rightclick', LeucenaApp.getSelectedCellId(), null, { vertices: vertices.length });
        }
        completeManualDraw();
      }
    });

    manualDrawState = {
      vertices, vertexMarkers, previewPoly, guideLine,
      clickListener, moveListener, dblClickListener, rightClickListener,
      removeLastVertex, addVertex, prevDblClickZoom,
      _drawMouseDownHandler, _drawMouseUpHandler
    };
    _syncToolbarExtras();
  }

  async function completeManualDraw() { // POST then render; restarts draw in draw mode unless _suppressDrawRestart
    if (!manualDrawState) return;
    const { vertices } = manualDrawState;

    if (vertices.length < 3) {
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('draw_cancel', LeucenaApp.getSelectedCellId(), null, { vertices: vertices.length });
      }
      cleanupManualDraw();
      if (vertices.length > 0) {
        LeucenaApp.showToast(LeucenaI18n.t('toast.min3Vertices'), 'warning');
      }
      if (activeMode === 'draw' && !_suppressDrawRestart) startDrawing();
      return;
    }

    const cellId = LeucenaApp.getSelectedCellId();
    if (!cellId) {
      cleanupManualDraw();
      LeucenaApp.showToast(LeucenaI18n.t('toast.selectCellFirst'), 'warning');
      if (activeMode === 'draw' && !_suppressDrawRestart) startDrawing();
      return;
    }

    const coordinates = vertices.map(p => [p.lng(), p.lat()]);
    coordinates.push(coordinates[0]);
    const geometry = { type: 'Polygon', coordinates: [coordinates] };

    cleanupManualDraw();

    try {
      const res = await fetch('/api/polygons', {
        method: 'POST',
        headers: LeucenaApp.authHeaders(),
        body: JSON.stringify({ grid_cell_id: cellId, geometry })
      });

      if (!res.ok) {
        const err = await res.json();
        LeucenaApp.showToast(err.error, 'error');
        if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
          LeucenaApp.logEvent('polygon_create_error', cellId, null, { error: err.error, status: res.status });
        }
        if (activeMode === 'draw' && !_suppressDrawRestart) startDrawing();
        return;
      }

      const result = await res.json();
      renderPolygon(result.id, geometry, result, false);
      if (typeof LeucenaMap !== 'undefined' && LeucenaMap.updateFilterCounts) LeucenaMap.updateFilterCounts();
      LeucenaApp.showToast(LeucenaI18n.t('toast.polySaved'), 'success');
      if (typeof LeucenaApp.onPolygonSaved === 'function') LeucenaApp.onPolygonSaved(result.area_ha || 0, result.cell_summary);
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('polygon_create', cellId, result.id, { vertices: coordinates.length - 1, area_ha: result.area_ha || 0 });
      }
    } catch (e) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.polySaveFail'), 'error');
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('polygon_create_error', cellId, null, { error: e.message || String(e), vertices: coordinates.length - 1 });
      }
    }

    if (activeMode === 'draw' && !_suppressDrawRestart) startDrawing();
  }

  function cleanupManualDraw() {
    if (!manualDrawState) return;
    const { vertexMarkers, previewPoly, guideLine,
            clickListener, moveListener, dblClickListener, rightClickListener,
            prevDblClickZoom, _drawMouseDownHandler, _drawMouseUpHandler } = manualDrawState;

    vertexMarkers.forEach(m => m.setMap(null));
    if (previewPoly) previewPoly.setMap(null);
    if (guideLine) guideLine.setMap(null);
    if (clickListener) google.maps.event.removeListener(clickListener);
    if (moveListener) google.maps.event.removeListener(moveListener);
    if (dblClickListener) google.maps.event.removeListener(dblClickListener);
    if (rightClickListener) google.maps.event.removeListener(rightClickListener);

    const map = LeucenaMap.getMap();
    if (map) {
      if (prevDblClickZoom !== undefined) map.setOptions({ disableDoubleClickZoom: prevDblClickZoom });
      if (_drawMouseDownHandler) map.getDiv().removeEventListener('mousedown', _drawMouseDownHandler);
      if (_drawMouseUpHandler) map.getDiv().removeEventListener('mouseup', _drawMouseUpHandler);
    }

    LeucenaMap.setGridClickable(true);
    hideDrawOverlay();

    if (map) _clearCrosshair(map);

    manualDrawState = null;
    syncClickable();
  }

  function undoDrawVertex() {
    if (!manualDrawState) return;
    const { vertices, removeLastVertex } = manualDrawState;

    if (vertices.length <= 1) {
      cleanupManualDraw();
      LeucenaApp.showToast(LeucenaI18n.t('toast.drawCancelled'), 'info');
      if (activeMode === 'draw') startDrawing();
      _syncToolbarExtras();
      return;
    }

    removeLastVertex();
    _syncToolbarExtras();
  }

  async function undoDeletePolygon() {
    if (deleteUndoStack.length === 0) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.nothingToUndo'), 'info');
      return;
    }

    const backup = deleteUndoStack.pop();

    try {
      const res = await fetch('/api/polygons', {
        method: 'POST',
        headers: LeucenaApp.authHeaders(),
        body: JSON.stringify({
          grid_cell_id: backup.grid_cell_id,
          geometry: backup.geometry
        })
      });

      if (!res.ok) {
        const err = await res.json();
        LeucenaApp.showToast(err.error, 'error');
        deleteUndoStack.push(backup);
        return;
      }

      const result = await res.json();
      renderPolygon(result.id, backup.geometry, result, false);
      if (typeof LeucenaMap !== 'undefined' && LeucenaMap.updateFilterCounts) LeucenaMap.updateFilterCounts();
      if (typeof LeucenaApp.onPolygonSaved === 'function') LeucenaApp.onPolygonSaved(result.area_ha || 0, result.cell_summary);
      LeucenaApp.showToast(LeucenaI18n.t('toast.polyRestored'), 'success');
    } catch (e) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.polyRestoreFail'), 'error');
      deleteUndoStack.push(backup);
    }
    _syncToolbarExtras();
  }

  // ── Edit undo ──

  async function undoEditPolygon() {
    if (editUndoStack.length === 0) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.nothingToUndo'), 'info');
      return;
    }
    const snapshot = editUndoStack.pop();
    const entry = drawnPolygons[snapshot.id];
    if (!entry) return;

    editUndoGuard = true;
    detachPathListeners(snapshot.id);

    const paths = geojsonRingsToPaths(snapshot.geometry.coordinates);
    entry.gmapsPoly.setPaths(paths);
    entry.data.geometry = JSON.parse(JSON.stringify(snapshot.geometry));
    entry._lastGeometry = JSON.parse(JSON.stringify(snapshot.geometry));

    if (entry.areaLabel) {
      entry.areaLabel.updateText(formatAreaLabel(calcAreaHa(snapshot.geometry)));
      entry.areaLabel.updatePosition(polygonCentroid(snapshot.geometry));
    }

    editUndoGuard = false;
    attachPathListeners(snapshot.id, entry.gmapsPoly);

    try {
      await fetch(`/api/polygons/${snapshot.id}`, {
        method: 'PUT',
        headers: LeucenaApp.authHeaders(),
        body: JSON.stringify({ geometry: snapshot.geometry })
      });
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('polygon_edit_undo', entry.data.grid_cell_id, snapshot.id, null);
      }
      LeucenaApp.showToast(LeucenaI18n.t('toast.polyRestored'), 'success');
    } catch (e) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.polyEditSaveFail'), 'error');
    }
    _syncToolbarExtras();
  }

  // ── Tool badges ──

  function _isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }

  function updateToolBadge(mode) {
    const overlay = document.getElementById('draw-instructions-overlay');
    if (!overlay) return;
    const t = LeucenaI18n.t;
    const touch = _isTouchDevice();

    if (mode === 'draw' || mode === 'delete' || mode === 'edit') {
      if (mode === 'delete' && _pendingDeleteId) {
        overlay.innerHTML = t(touch ? 'badge.deleteConfirmTouch' : 'badge.deleteConfirm')
          + '<div class="draw-overlay-actions">'
          + '<button class="btn-overlay-action btn-overlay-delete" id="overlay-delete-confirm">' + t('badge.deleteBtn') + '</button>'
          + '<button class="btn-overlay-action btn-overlay-cancel" id="overlay-delete-cancel">' + t('badge.cancelBtn') + '</button>'
          + '</div>';
        document.getElementById('overlay-delete-confirm').addEventListener('click', () => {
          if (!_pendingDeleteId) return;
          if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
            LeucenaApp.logEvent('touch_confirm_delete', LeucenaApp.getSelectedCellId(), _pendingDeleteId, null);
          }
          const id = _pendingDeleteId;
          clearPendingDelete();
          deletePolygon(id);
        });
        document.getElementById('overlay-delete-cancel').addEventListener('click', () => {
          if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
            LeucenaApp.logEvent('touch_cancel_delete', LeucenaApp.getSelectedCellId(), _pendingDeleteId, null);
          }
          clearPendingDelete();
        });
      } else {
        const key = mode === 'draw' ? (touch ? 'badge.drawTouch' : 'badge.draw')
                  : mode === 'delete' ? (touch ? 'badge.deleteTouch' : 'badge.delete')
                  : (touch ? 'badge.editTouch' : 'badge.edit');
        overlay.textContent = t(key);
      }
      overlay.classList.remove('hidden');
    } else {
      overlay.innerHTML = '';
      overlay.classList.add('hidden');
    }

    _syncToolbarExtras();
  }

  function _syncToolbarExtras() {
    const undoBtn = document.getElementById('tool-undo');
    const finishBtn = document.getElementById('tool-finish-draw');
    if (undoBtn) {
      const hasUndo = (activeMode === 'delete' && deleteUndoStack.length > 0)
        || (activeMode === 'edit' && editUndoStack.length > 0)
        || (activeMode === 'draw' && manualDrawState && manualDrawState.vertices.length > 0)
        || (activeMode === 'hole' && manualHoleState && manualHoleState.vertices.length > 0);
      undoBtn.classList.toggle('hidden', !hasUndo);
    }
    if (finishBtn) {
      const canFinish = (activeMode === 'draw' && manualDrawState && manualDrawState.vertices.length >= 3)
        || (activeMode === 'hole' && manualHoleState && manualHoleState.vertices.length >= 3);
      finishBtn.classList.toggle('hidden', !canFinish);
    }
  }

  function canEditPolygon(entry) {
    const username = LeucenaApp.getUsername();
    if (!username) return false;
    // team+ (team, admin, superadmin) podem refinar qualquer polígono como
    // parte do fluxo de QC review (Buraco / Remover Vértice / mover vértice).
    if (LeucenaApp.isTeamOrAbove && LeucenaApp.isTeamOrAbove()) return true;
    if (LeucenaApp.isAdminUser()) return true;
    return entry.data.created_by === username;
  }

  function canDeletePolygon(entry) {
    const username = LeucenaApp.getUsername();
    if (!username) return false;
    if (LeucenaApp.isTeamOrAbove && LeucenaApp.isTeamOrAbove()) return true;
    if (LeucenaApp.isAdminUser()) return true;
    return entry.data.created_by === username;
  }

  function toggleEditPolygon(id) {
    const entry = drawnPolygons[id];
    if (!entry) return;

    if (!canEditPolygon(entry)) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.polyBelongs', entry.data.created_by), 'warning');
      return;
    }

    const cellId = entry.data.grid_cell_id;
    const selectedCell = LeucenaApp.getSelectedCellId();
    const cellData = LeucenaApp.getSelectedCellData();

    if (cellId !== selectedCell || !cellData || cellData.locked_by !== LeucenaApp.getUsername()) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.lockCellToEdit'), 'warning');
      return;
    }

    const isEditable = entry.gmapsPoly.getEditable();
    entry.gmapsPoly.setEditable(!isEditable);

    if (!isEditable) {
      const coords = pathsToGeoJSONCoords(entry.gmapsPoly);
      entry._lastGeometry = { type: 'Polygon', coordinates: JSON.parse(JSON.stringify(coords)) };
      attachPathListeners(id, entry.gmapsPoly);
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('polygon_edit_start', entry.data.grid_cell_id, id, null);
      }
    } else {
      detachPathListeners(id);
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('polygon_edit_end', entry.data.grid_cell_id, id, null);
      }
    }
  }

  async function savePolygonGeometry(id, gmapsPoly) {
    const coordinates = pathsToGeoJSONCoords(gmapsPoly);
    const geometry = { type: 'Polygon', coordinates: coordinates };
    const entry = drawnPolygons[id];

    try {
      const res = await fetch(`/api/polygons/${id}`, {
        method: 'PUT',
        headers: LeucenaApp.authHeaders(),
        body: JSON.stringify({ geometry })
      });
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('polygon_edit_save', entry ? entry.data.grid_cell_id : null, id, { rings: coordinates.length, ok: res.ok });
      }
      if (res.ok && entry) {
        const ha = calcAreaHa(geometry);
        entry.data.area_ha = ha;
        if (typeof LeucenaQC !== 'undefined' && LeucenaQC.syncSavedAreaAfterGeometryPut) {
          LeucenaQC.syncSavedAreaAfterGeometryPut(id, ha);
        }
      }
    } catch (e) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.polyEditSaveFail'), 'error');
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('polygon_edit_save_error', entry ? entry.data.grid_cell_id : null, id, { error: e.message || String(e) });
      }
    }
  }

  function clearPendingDelete() {
    if (_pendingDeleteId && drawnPolygons[_pendingDeleteId]) {
      const entry = drawnPolygons[_pendingDeleteId];
      if (entry._qcFocused) {
        entry.gmapsPoly.setOptions(POLY_STYLE_QC_FOCUS);
      } else {
        const crole = entry.data.created_by_role || 'contributor';
        const qcStatus = entry.data.qc_status || 'unreviewed';
        entry.gmapsPoly.setOptions(getPolyStyle(crole, qcStatus));
      }
    }
    _pendingDeleteId = null;
    updateToolBadge(activeMode);
  }

  function selectForDeletion(id) { // two-step delete: red highlight, then Delete/Backspace confirms (see keydown handler)
    const entry = drawnPolygons[id];
    if (!entry) return;

    if (!canDeletePolygon(entry)) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.polyBelongsAdmin', entry.data.created_by), 'warning');
      return;
    }

    const cellId = entry.data.grid_cell_id;
    const selectedCell = LeucenaApp.getSelectedCellId();
    const cellData = LeucenaApp.getSelectedCellData();
    if (cellId !== selectedCell || !cellData || cellData.locked_by !== LeucenaApp.getUsername()) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.lockCellToDelete'), 'warning');
      return;
    }

    if (_pendingDeleteId === id) {
      clearPendingDelete();
      return;
    }

    clearPendingDelete();
    _pendingDeleteId = id;
    entry.gmapsPoly.setOptions({
      strokeColor: '#ef4444',
      fillColor: '#ef4444',
      fillOpacity: 0.4,
      strokeWeight: 3
    });
    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
      LeucenaApp.logEvent('polygon_select_delete', entry.data.grid_cell_id, id, null);
    }
    updateToolBadge('delete');
  }

  async function deletePolygon(id) {
    const entry = drawnPolygons[id];
    if (!entry) return;

    if (!canDeletePolygon(entry)) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.polyBelongsAdmin', entry.data.created_by), 'warning');
      return;
    }

    const cellId = entry.data.grid_cell_id;
    const selectedCell = LeucenaApp.getSelectedCellId();
    const cellData = LeucenaApp.getSelectedCellData();

    if (cellId !== selectedCell || !cellData || cellData.locked_by !== LeucenaApp.getUsername()) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.lockCellToDelete'), 'warning');
      return;
    }

    const backup = {
      id,
      grid_cell_id: entry.data.grid_cell_id,
      geometry: entry.data.geometry,
      created_by: entry.data.created_by
    };

    try {
      const res = await fetch(`/api/polygons/${id}`, {
        method: 'DELETE',
        headers: LeucenaApp.authHeaders()
      });
      if (!res.ok) {
        const err = await res.json();
        LeucenaApp.showToast(err.error, 'error');
        return;
      }
      const delBody = await res.json();
      entry.gmapsPoly.setMap(null);
      if (entry.areaLabel) entry.areaLabel.setMap(null);
      delete drawnPolygons[id];
      delete polyBounds[id];
      deleteUndoStack.push(backup);
      if (typeof LeucenaMap !== 'undefined' && LeucenaMap.updateFilterCounts) LeucenaMap.updateFilterCounts();
      if (typeof LeucenaApp.onPolygonDeleted === 'function') LeucenaApp.onPolygonDeleted(entry.data.area_ha || 0, delBody.cell_summary);
      LeucenaApp.showToast(LeucenaI18n.t('toast.polyDeleted'), 'success');
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('polygon_delete', cellId, id, { created_by: backup.created_by });
      }
    } catch (e) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.polyDeleteFail'), 'error');
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('polygon_delete_error', cellId, id, { error: e.message || String(e) });
      }
    }
    _syncToolbarExtras();
  }

  function makeAllNonEditable() {
    for (const [id, entry] of Object.entries(drawnPolygons)) {
      entry.gmapsPoly.setEditable(false);
      detachPathListeners(id);
    }
  }

  function deactivate() {
    deleteUndoStack.length = 0;
    editUndoStack.length = 0;
    cleanupManualDraw();
    setMode('select');
  }

  function setVisible(visible) {
    const map = LeucenaMap.getMap();
    const viewport = map ? map.getBounds() : null;
    for (const [id, entry] of Object.entries(drawnPolygons)) {
      const crole = entry.data.created_by_role || 'contributor';
      const qcStatus = entry.data.qc_status || 'unreviewed';
      const inView = !viewport || !polyBounds[id] || viewport.intersects(polyBounds[id]);
      const show = visible && shouldShowPoly(crole, qcStatus) && inView;
      entry.gmapsPoly.setMap(show ? map : null);
      if (entry.areaLabel) entry.areaLabel.setMap(show && _areaLabelsVisible ? map : null);
    }
  }

  function setMemberMasksVisible(visible) {
    showMemberMasks = visible;
    refreshPolyVisibility();
  }

  function setContributorMasksVisible(visible) {
    showContributorMasks = visible;
    refreshPolyVisibility();
  }

  /** Toggle visibility of contributor masks for a specific QC status. */
  function setQcStatusVisible(qcStatus, visible) {
    if (!qcStatus || !(qcStatus in _qcVisible)) return;
    _qcVisible[qcStatus] = !!visible;
    refreshPolyVisibility();
  }

  function refreshPolyVisibility() {
    const globalShow = LeucenaMap.getShowPolygons();
    const map = LeucenaMap.getMap();
    const viewport = map ? map.getBounds() : null;
    const currentState = typeof LeucenaMap.getCurrentState === 'function' ? LeucenaMap.getCurrentState() : null;
    const brazilOverview = !currentState || currentState === 'WORLD';
    const loadedCells = !brazilOverview ? LeucenaMap.getGridData() : null;
    const hasEditFilter = typeof LeucenaMap.isEditNeighborOrSelf === 'function';
    for (const [id, entry] of Object.entries(drawnPolygons)) {
      if (brazilOverview) {
        entry.gmapsPoly.setMap(null);
        if (entry.areaLabel) entry.areaLabel.setMap(null);
        continue;
      }
      const crole = entry.data.created_by_role || 'contributor';
      const qcStatus = entry.data.qc_status || 'unreviewed';
      const inView = !viewport || !polyBounds[id] || viewport.intersects(polyBounds[id]);
      const inState = !currentState || (entry.data.grid_cell_id && loadedCells && loadedCells[entry.data.grid_cell_id]);
      const inEditScope = !hasEditFilter || LeucenaMap.isEditNeighborOrSelf(entry.data.grid_cell_id);
      const inQcCell = _qcCellFilterId == null || entry._qcFocused
        || String(entry.data.grid_cell_id) === _qcCellFilterId;
      const show = globalShow && shouldShowPoly(crole, qcStatus) && inView && inState && inEditScope && inQcCell;
      entry.gmapsPoly.setMap(show ? map : null);
      if (entry.areaLabel) entry.areaLabel.setMap(show && _areaLabelsVisible ? map : null);
    }
  }

  function refreshPolyStyles() {
    for (const entry of Object.values(drawnPolygons)) {
      const crole = entry.data.created_by_role || 'contributor';
      const qcStatus = entry.data.qc_status || 'unreviewed';
      // QC review focus overrides everything else so the user always knows
      // which polygon is in the carousel.
      if (entry._qcFocused) {
        entry.gmapsPoly.setOptions(POLY_STYLE_QC_FOCUS);
        continue;
      }
      const style = getPolyStyle(crole, qcStatus);
      entry.gmapsPoly.setOptions(style);
    }
    refreshPolyVisibility();
  }

  // ── Phase 6 — QC review helpers (consumed by qc.js) ──
  // Lookup, focus highlight, single-polygon editable toggle. Kept inside
  // drawing.js so all polygon state mutations stay funneled through one
  // module (avoids the QC code reaching into private maps).

  function getPolyEntry(id) {
    return drawnPolygons[id] || null;
  }

  /** Restrict visible polygons to one grid cell (null = no restriction). */
  function setQcCellFilter(cellId) {
    _qcCellFilterId = cellId == null ? null : String(cellId);
    refreshPolyVisibility();
  }

  function setQcFocus(id, focused) {
    const entry = drawnPolygons[id];
    if (!entry) return;
    entry._qcFocused = !!focused;
    if (focused) {
      entry.gmapsPoly.setOptions(POLY_STYLE_QC_FOCUS);
      // Force the polygon visible regardless of the current state filter so
      // QC works even when the admin opened the picker from Brazil view or
      // from a state different than the polygon's home cell.
      const map = typeof LeucenaMap !== 'undefined' ? LeucenaMap.getMap() : null;
      if (map) entry.gmapsPoly.setMap(map);
    } else {
      const crole = entry.data.created_by_role || 'contributor';
      const qcStatus = entry.data.qc_status || 'unreviewed';
      entry.gmapsPoly.setOptions(getPolyStyle(crole, qcStatus));
      // Re-evaluate visibility through the standard pipeline so the polygon
      // hides itself if the admin was in a different state when reviewing.
      refreshPolyVisibility();
    }
  }

  function setPolyEditableSingle(id, editable) {
    const entry = drawnPolygons[id];
    if (!entry) return;
    entry.gmapsPoly.setEditable(!!editable);
    if (editable) {
      const coords = pathsToGeoJSONCoords(entry.gmapsPoly);
      entry._lastGeometry = { type: 'Polygon', coordinates: JSON.parse(JSON.stringify(coords)) };
      attachPathListeners(id, entry.gmapsPoly);
    } else {
      detachPathListeners(id);
    }
  }

  function getPolyCurrentGeometry(id) {
    const entry = drawnPolygons[id];
    if (!entry) return null;
    return { type: 'Polygon', coordinates: pathsToGeoJSONCoords(entry.gmapsPoly) };
  }

  // ── Phase 6 — QC mode integration with the regular edit pipeline ──
  // QC admins don't hold a cell lock, so the standard hole / vertex tools
  // (which gate on lock ownership) need bypass entry points. These helpers
  // also leverage the existing editUndoStack/auto-save plumbing so all the
  // undo + persistence behavior comes "for free".

  /**
   * Quantos snapshots de undo existem para um polígono específico.
   * Usado pelo painel QC para habilitar/desabilitar o botão "Desfazer".
   */
  function getEditUndoCountForPolygon(polyId) {
    if (polyId == null) return 0;
    let n = 0;
    for (const s of editUndoStack) if (s.id === polyId) n++;
    return n;
  }

  /**
   * Desfaz a última edição do polígono dado, restaurando a geometria e
   * persistindo no servidor. Retorna true se algo foi desfeito.
   *
   * Diferente de undoEditPolygon (que opera no topo do stack global), esta
   * versão filtra pelo id — necessário no modo QC porque snapshots de
   * polígonos anteriores podem estar acima na pilha.
   */
  async function qcUndoForPolygon(polyId) {
    if (polyId == null) return false;
    let foundIdx = -1;
    for (let i = editUndoStack.length - 1; i >= 0; i--) {
      if (editUndoStack[i].id === polyId) { foundIdx = i; break; }
    }
    if (foundIdx === -1) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.nothingToUndo'), 'info');
      return false;
    }
    const snapshot = editUndoStack.splice(foundIdx, 1)[0];
    const entry = drawnPolygons[snapshot.id];
    if (!entry) return false;

    editUndoGuard = true;
    detachPathListeners(snapshot.id);
    const paths = geojsonRingsToPaths(snapshot.geometry.coordinates);
    entry.gmapsPoly.setPaths(paths);
    entry.data.geometry = JSON.parse(JSON.stringify(snapshot.geometry));
    entry._lastGeometry = JSON.parse(JSON.stringify(snapshot.geometry));
    if (entry.areaLabel) {
      entry.areaLabel.updateText(formatAreaLabel(calcAreaHa(snapshot.geometry)));
      entry.areaLabel.updatePosition(polygonCentroid(snapshot.geometry));
    }
    editUndoGuard = false;
    attachPathListeners(snapshot.id, entry.gmapsPoly);

    try {
      const res = await fetch(`/api/polygons/${snapshot.id}`, {
        method: 'PUT',
        headers: LeucenaApp.authHeaders(),
        body: JSON.stringify({ geometry: snapshot.geometry })
      });
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('qc_undo_edit', entry.data.grid_cell_id, snapshot.id, null);
      }
      if (res.ok) {
        const ha = calcAreaHa(snapshot.geometry);
        entry.data.area_ha = ha;
        if (typeof LeucenaQC !== 'undefined' && LeucenaQC.syncSavedAreaAfterGeometryPut) {
          LeucenaQC.syncSavedAreaAfterGeometryPut(snapshot.id, ha);
        }
      }
      return true;
    } catch (e) {
      LeucenaApp.showToast(LeucenaI18n.t('toast.polyEditSaveFail'), 'error');
      return false;
    }
  }

  /**
   * Inicia o modo de desenhar buraco no polígono em revisão, sem checar
   * cell lock (admin QC). Reaproveita toda a pipeline manual de hole.
   *
   * Aceita um callback `onComplete` que é chamado quando o modo hole
   * termina (sucesso, cancelamento ou Esc). Permite que qc.js sincronize
   * o estado visual do seu botão "Buraco".
   *
   * IMPORTANTE: o polígono em foco no QC está editável (handles de vértice
   * visíveis). Esses handles capturam cliques e impedem que o
   * map.click do hole drawing receba os cliques (ou pior: redisparam o
   * polygon.click handler nativo). Por isso desativamos editable enquanto
   * o hole está sendo desenhado e restauramos no onComplete.
   */
  let _qcHoleOnComplete = null;
  let _qcHoleWasEditable = false;
  function qcEnterHoleMode(polyId, onComplete) {
    const entry = drawnPolygons[polyId];
    if (!entry) return false;
    if (_qcHolePoller) {
      clearInterval(_qcHolePoller);
      _qcHolePoller = null;
    }
    clearHoleTarget();
    holeTargetId = polyId;
    _qcHoleWasEditable = !!entry.gmapsPoly.getEditable();
    if (_qcHoleWasEditable) entry.gmapsPoly.setEditable(false);
    entry.gmapsPoly.setOptions(HOLE_HIGHLIGHT);
    activeMode = 'hole';
    _qcHoleOnComplete = typeof onComplete === 'function' ? onComplete : null;
    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
      LeucenaApp.logEvent('qc_hole_start', entry.data.grid_cell_id, polyId, {
        wasEditable: _qcHoleWasEditable,
        ..._cellLogCtx()
      });
    }
    LeucenaApp.showToast(LeucenaI18n.t('toast.holeDrawNow'), 'info');
    // Defer hole drawing one paint after setEditable(false) so Google Maps
    // can tear down vertex handles; otherwise the first click can still hit
    // a phantom handle and never reach map.click / poly.click routing.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (activeMode !== 'hole' || holeTargetId !== polyId) {
          if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
            LeucenaApp.logEvent('qc_hole_start_aborted', entry.data.grid_cell_id, polyId, {
              activeMode, holeTargetId
            });
          }
          return;
        }
        startHoleDrawing(polyId);
      });
    });

    // Poll the hole-drawing state machine; when manualHoleState clears we
    // know the hole flow has ended (completed, escaped, or hot-switched).
    // This lets qc.js reset its button highlight without having to hook
    // into every internal cleanup path.
    _qcHolePoller = setInterval(() => {
      if (!manualHoleState && activeMode !== 'hole') {
        clearInterval(_qcHolePoller);
        _qcHolePoller = null;
        // Restore the focused polygon's editability so the admin can keep
        // dragging vertices after the hole is done (or aborted).
        const e2 = drawnPolygons[polyId];
        if (e2 && _qcHoleWasEditable) {
          if (e2._qcFocused) {
            qcResumeFocusEditing(polyId);
          } else {
            e2.gmapsPoly.setEditable(true);
            attachPathListeners(polyId, e2.gmapsPoly);
          }
        }
        _qcHoleWasEditable = false;
        if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
          LeucenaApp.logEvent('qc_hole_end', e2 ? e2.data.grid_cell_id : null, polyId, null);
        }
        if (_qcHoleOnComplete) {
          try { _qcHoleOnComplete(); } catch (_) { /* noop */ }
          _qcHoleOnComplete = null;
        }
      }
    }, 250);
    return true;
  }

  function qcExitHoleMode() {
    if (activeMode !== 'hole') return;
    const tid = holeTargetId;
    if (_qcHolePoller) {
      clearInterval(_qcHolePoller);
      _qcHolePoller = null;
    }
    cleanupManualHole();
    clearHoleTarget();
    activeMode = 'select';
    // Polling in qcEnterHoleMode will pick up the state change next tick
    // and restore editability + fire onComplete.
    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
      LeucenaApp.logEvent('qc_hole_exit_user', LeucenaApp.getSelectedCellId(), tid, null);
    }
  }

  /**
   * Re-aplica foco QC + editable + path listeners após ferramentas auxiliares
   * (remover vértice, etc.) que mexem em stroke/editable temporariamente.
   */
  function qcResumeFocusEditing(polyId) {
    const entry = drawnPolygons[polyId];
    if (!entry) return;
    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
      LeucenaApp.logEvent('qc_resume_focus_edit', entry.data.grid_cell_id, polyId, {
        qcFocused: !!entry._qcFocused
      });
    }
    if (entry._qcFocused) {
      setQcFocus(polyId, true);
    }
    setPolyEditableSingle(polyId, true);
  }

  /**
   * Modo "remover vértice" para QC: anexa um listener no polígono e no
   * map. Clicar num vértice remove ele (auto-save via remove_at). Clicar
   * em qualquer outro lugar (corpo do polígono, mapa) sai do modo e
   * volta ao estado de edição normal — UX requested pelo usuário pra
   * evitar ficar preso no modo após terminar.
   *
   * Retorna a função de teardown ou null se falhou.
   */
  let _qcVertexRemoveTeardown = null;
  let _qcVertexRemoveOnExit = null;
  function qcEnterRemoveVertexMode(polyId, onExit) {
    qcExitRemoveVertexMode();
    const entry = drawnPolygons[polyId];
    if (!entry) return null;
    const poly = entry.gmapsPoly;
    _qcVertexRemoveOnExit = typeof onExit === 'function' ? onExit : null;
    // Recolor briefly so admin sees the mode is on.
    poly.setOptions({ strokeColor: '#f87171', strokeWeight: 4 });
    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
      LeucenaApp.logEvent('qc_vertex_remove_enter', entry.data.grid_cell_id, polyId, null);
    }

    const polyClickHandler = google.maps.event.addListener(poly, 'click', (e) => {
      // Log every poly click so the admin can audit what's happening.
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('qc_vertex_remove_polyclick', entry.data.grid_cell_id, polyId, {
          vertex: e.vertex == null ? null : e.vertex,
          edge: e.edge == null ? null : e.edge,
          path: e.path == null ? null : e.path
        });
      }
      if (e.vertex == null) {
        // Click was on the polygon body, not on a vertex handle. User wants
        // to exit the tool (per their request). Auto-exit + return to edit.
        if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
          LeucenaApp.logEvent('qc_vertex_remove_body_exit', entry.data.grid_cell_id, polyId, null);
        }
        qcExitRemoveVertexMode();
        return;
      }
      const path = poly.getPaths().getAt(e.path || 0);
      if (!path) return;
      // Refuse to delete below the 3-vertex floor (would invalidate ring).
      if (path.getLength() <= 3) {
        LeucenaApp.showToast(LeucenaI18n.t('qc.vertexMin3', 'Polígono precisa de ao menos 3 vértices.'), 'warning');
        if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
          LeucenaApp.logEvent('qc_vertex_remove_blocked_min3', entry.data.grid_cell_id, polyId, null);
        }
        return;
      }
      path.removeAt(e.vertex);
      // Auto-save fires via remove_at listener attached by attachPathListeners.
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        LeucenaApp.logEvent('qc_vertex_remove', entry.data.grid_cell_id, polyId, { vertex: e.vertex });
      }
      // Stay active so the admin can remove multiple vertices in a row.
    });

    // Map click handler: catches clicks that miss the polygon entirely.
    // Per user request: clicking the map should also exit the tool and
    // return to plain edit mode.
    const map = LeucenaMap.getMap();
    const mapClickHandler = map.addListener('click', (ev) => {
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        const ll = ev && ev.latLng;
        LeucenaApp.logEvent('qc_vertex_remove_mapclick', entry.data.grid_cell_id, polyId, {
          lat: ll ? ll.lat() : null,
          lng: ll ? ll.lng() : null
        });
      }
      qcExitRemoveVertexMode();
    });

    _qcVertexRemoveTeardown = () => {
      google.maps.event.removeListener(polyClickHandler);
      google.maps.event.removeListener(mapClickHandler);
      if (typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
        const e0 = drawnPolygons[polyId];
        LeucenaApp.logEvent('qc_vertex_remove_exit', e0 ? e0.data.grid_cell_id : null, polyId, null);
      }
      // Restore cyan QC focus + vertex editing (handles + auto-save).
      qcResumeFocusEditing(polyId);
      // Notify caller (qc.js) so it can reset button visual state.
      if (_qcVertexRemoveOnExit) {
        try { _qcVertexRemoveOnExit(); } catch (_) { /* noop */ }
        _qcVertexRemoveOnExit = null;
      }
    };
    return _qcVertexRemoveTeardown;
  }
  function qcExitRemoveVertexMode() {
    if (_qcVertexRemoveTeardown) {
      try { _qcVertexRemoveTeardown(); } catch (_) { /* ignore */ }
      _qcVertexRemoveTeardown = null;
    }
  }

  function setPolyQcStatus(id, qcStatus, qcBy, qcAt) {
    const entry = drawnPolygons[id];
    if (!entry) return;
    entry.data.qc_status = qcStatus;
    entry.data.qc_by = qcBy || null;
    entry.data.qc_at = qcAt || null;
    if (entry._qcFocused) return; // focus style stays until QC mode unfocuses
    const crole = entry.data.created_by_role || 'contributor';
    entry.gmapsPoly.setOptions(getPolyStyle(crole, qcStatus));
  }

  function polygonCountsInLoadedState() {
    const empty = { member: 0, contributor: 0, total: 0, qc: { unreviewed: 0, flagged: 0, rejected: 0, approved: 0 } };
    const stateActive = typeof LeucenaMap !== 'undefined' && LeucenaMap.getCurrentState && LeucenaMap.getCurrentState();
    if (!stateActive || stateActive === 'WORLD') return empty;
    const loaded = LeucenaMap.getGridData && LeucenaMap.getGridData();
    if (!loaded) return empty;
    let member = 0;
    let contributor = 0;
    const qc = { unreviewed: 0, flagged: 0, rejected: 0, approved: 0 };
    for (const entry of Object.values(drawnPolygons)) {
      const gid = entry.data.grid_cell_id;
      if (!gid || !loaded[gid]) continue;
      const crole = entry.data.created_by_role || 'contributor';
      if (isMemberRole(crole)) {
        member++;
      } else {
        contributor++;
        const s = entry.data.qc_status || 'unreviewed';
        if (qc[s] !== undefined) qc[s]++;
      }
    }
    return { member, contributor, total: member + contributor, qc };
  }

  function getPolygonCounts() {
    return polygonCountsInLoadedState();
  }

  function addRemotePolygon(data) {
    renderPolygon(data.id, data.geometry, data, false);
    if (typeof LeucenaMap !== 'undefined' && LeucenaMap.updateFilterCounts) LeucenaMap.updateFilterCounts();
  }

  function updateRemotePolygon(data) {
    const entry = drawnPolygons[data.id];
    if (!entry) return;
    if (entry.gmapsPoly.getEditable()) return;
    const paths = geojsonRingsToPaths(data.geometry.coordinates);
    entry.gmapsPoly.setPaths(paths);
    entry.data.geometry = data.geometry;
    if (entry.areaLabel) {
      const ha = data.area_ha != null ? data.area_ha : calcAreaHa(data.geometry);
      entry.areaLabel.updateText(formatAreaLabel(ha));
      entry.areaLabel.updatePosition(polygonCentroid(data.geometry));
    }
  }

  function removeRemotePolygon(id) {
    const entry = drawnPolygons[id];
    if (!entry) return;
    entry.gmapsPoly.setMap(null);
    if (entry.areaLabel) entry.areaLabel.setMap(null);
    delete drawnPolygons[id];
    delete polyBounds[id];
    if (typeof LeucenaMap !== 'undefined' && LeucenaMap.updateFilterCounts) LeucenaMap.updateFilterCounts();
  }

  function getActiveMode() {
    return activeMode;
  }

  function setClickable(clickable) {
    for (const entry of Object.values(drawnPolygons)) {
      entry.gmapsPoly.setOptions({ clickable: clickable });
    }
  }

  function getPolygonCount() {
    const c = polygonCountsInLoadedState();
    return c.total;
  }

  /** Contagem de polígonos numa célula (ex.: modal de desbloqueio). */
  function getPolygonCountForCell(cellId) {
    if (cellId == null) return 0;
    let n = 0;
    for (const entry of Object.values(drawnPolygons)) {
      if (entry.data.grid_cell_id === cellId) n++;
    }
    return n;
  }

  /**
   * Quantos polígonos numa célula têm um dado qc_status (default 'unreviewed').
   * Usado pela sidebar admin para decidir se mostra o botão "Modo Revisão"
   * e quantos pendentes existem antes de abrir o carrossel.
   */
  function countPolygonsByQcStatus(cellId, qcStatus) {
    if (cellId == null) return 0;
    const target = qcStatus || 'unreviewed';
    let n = 0;
    for (const entry of Object.values(drawnPolygons)) {
      if (entry.data.grid_cell_id !== cellId) continue;
      const s = entry.data.qc_status || 'unreviewed';
      if (s === target) n++;
    }
    return n;
  }

  function getTotalPolygonCount() {
    return Object.keys(drawnPolygons).length;
  }

  function clearUndoHistory() {
    deleteUndoStack.length = 0;
    cleanupManualDraw();
  }

  function setAreaLabelsVisible(visible) {
    _areaLabelsVisible = visible;
    const map = LeucenaMap.getMap();
    const globalShow = LeucenaMap.getShowPolygons();
    const viewport = map ? map.getBounds() : null;
    const stateActive = typeof LeucenaMap.getCurrentState === 'function' && LeucenaMap.getCurrentState();
    const isRegionLoaded = !!stateActive && stateActive !== 'WORLD';
    const loadedCells = isRegionLoaded ? LeucenaMap.getGridData() : null;
    for (const [id, entry] of Object.entries(drawnPolygons)) {
      if (!entry.areaLabel) continue;
      const crole = entry.data.created_by_role || 'contributor';
      const qcStatus = entry.data.qc_status || 'unreviewed';
      const inView = !viewport || !polyBounds[id] || viewport.intersects(polyBounds[id]);
      const inState = !isRegionLoaded || (entry.data.grid_cell_id && loadedCells && loadedCells[entry.data.grid_cell_id]);
      const show = visible && isRegionLoaded && globalShow && shouldShowPoly(crole, qcStatus) && inView && inState;
      entry.areaLabel.setMap(show ? map : null);
    }
  }

  return {
    init,
    deactivate,
    setVisible,
    setMemberMasksVisible,
    setContributorMasksVisible,
    setQcStatusVisible,
    refreshPolyStyles,
    addRemotePolygon,
    updateRemotePolygon,
    removeRemotePolygon,
    getActiveMode,
    setMode,
    syncStreetViewToolbarActive,
    setClickable,
    syncClickable,
    getPolygonCount,
    getPolygonCountForCell,
    countPolygonsByQcStatus,
    getEditUndoCountForPolygon,
    qcUndoForPolygon,
    qcEnterHoleMode,
    qcExitHoleMode,
    qcEnterRemoveVertexMode,
    qcExitRemoveVertexMode,
    qcResumeFocusEditing,
    flushPendingPolygonSave,
    getTotalPolygonCount,
    getPolygonCounts,
    clearUndoHistory,
    setAreaLabelsVisible,
    refreshPolyVisibility,
    isPolygonInProgress,
    confirmAbandonDraw,
    updateMouseLatLng(latLng) { _lastMouseLatLng = latLng; },
    isEditModified() { return _editModified; },
    exitEditMode() { if (activeMode === 'edit') { setMode('select'); } },
    /* Called from map.js when the user clicks empty map while delete mode is
       armed. Polygon clicks don't reach the map listener (intercepted by the
       polygon's own listener that toggles selectForDelete), so this only fires
       on truly empty clicks — which is exactly when we want to disarm the tool
       to avoid further accidental deletions. */
    exitDeleteMode() { if (activeMode === 'delete') { setMode('select'); } },
    hasPendingDelete() { return !!_pendingDeleteId; },
    // Phase 6 — QC review hooks (used by qc.js)
    getPolyEntry,
    getLiveAreaHaForPolygon,
    setQcFocus,
    setQcCellFilter,
    setPolyEditableSingle,
    getPolyCurrentGeometry,
    setPolyQcStatus
  };
})();
