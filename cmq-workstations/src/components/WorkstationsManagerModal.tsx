import React, { useState, useRef } from 'react';
import {
  Workstation,
  LabId,
  normalizeLab,
  makeWorkstationId,
  DEFAULT_LAB,
  DEFAULT_LABS,
  UNALLOCATED_LAB,
  labTagClass,
} from '../types';
import { WorkstationThumbnail } from './WorkstationThumbnail';
import { formatBayLabel } from '../utils/dateUtils';
import { 
  Server, 
  X, 
  Plus, 
  Edit2, 
  Trash2, 
  Camera, 
  Upload, 
  Building2
} from 'lucide-react';

interface WorkstationsManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  workstations: Workstation[];
  labs: LabId[];
  /** Labs turned off in Laboratórios — still listed here, grayed */
  disabledLabs?: LabId[];
  onSaveWorkstation: (ws: Workstation) => void;
  onDeleteWorkstation: (id: string) => void;
  onAddLab: (lab: LabId) => void;
  initialEditWsId?: string;
}

function parseBayCode(raw: string): number | string {
  const t = raw.trim();
  if (!t) return '';
  if (/^\d+$/.test(t)) return parseInt(t, 10);
  return t;
}

export const WorkstationsManagerModal: React.FC<WorkstationsManagerModalProps> = ({
  isOpen,
  onClose,
  workstations,
  labs,
  disabledLabs = [],
  onSaveWorkstation,
  onDeleteWorkstation,
  onAddLab,
  initialEditWsId,
}) => {
  const [editingWs, setEditingWs] = useState<Workstation | null>(() => {
    if (initialEditWsId) {
      return workstations.find((w) => w.id === initialEditWsId) || null;
    }
    return null;
  });
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(false);
  const [filterLab, setFilterLab] = useState<string>('all');

  // Form states
  const [bayNumber, setBayNumber] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [lab, setLab] = useState<LabId>(DEFAULT_LAB);
  const [location, setLocation] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [ip, setIp] = useState<string>('');
  const [gpu, setGpu] = useState<string>('');
  const [cpu, setCpu] = useState<string>('');
  const [ram, setRam] = useState<string>('');
  const [internalStorage, setInternalStorage] = useState<string>('');
  const [showAddLab, setShowAddLab] = useState(false);
  const [newLabName, setNewLabName] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const managedLabs = (labs.length ? labs : DEFAULT_LABS).filter((l) => l !== UNALLOCATED_LAB);
  const labOptions = [...managedLabs, UNALLOCATED_LAB];
  const disabledSet = new Set(disabledLabs.map((l) => l.toLowerCase()));
  const isLabDisabled = (labName?: string | null) =>
    disabledSet.has(normalizeLab(labName).toLowerCase());

  const filteredWorkstations =
    filterLab === 'all'
      ? workstations
      : workstations.filter((w) => normalizeLab(w.lab) === filterLab);

  if (!isOpen) return null;

  const startEdit = (ws: Workstation) => {
    setEditingWs(ws);
    setIsCreatingNew(false);
    setBayNumber(ws.bayNumber === '' || ws.bayNumber == null ? '' : String(ws.bayNumber));
    setName(ws.name);
    setLab(normalizeLab(ws.lab));
    setLocation(ws.location || '');
    setImageUrl(ws.imageUrl || '');
    setIp(ws.ip || '');
    setGpu(ws.gpu);
    setCpu(ws.cpu);
    setRam(ws.ram);
    setInternalStorage(ws.internalStorage || '');
  };

  const startCreate = () => {
    setEditingWs(null);
    setIsCreatingNew(true);
    setBayNumber('');
    setName('');
    setLab(DEFAULT_LAB);
    setLocation('');
    setShowAddLab(false);
    setNewLabName('');
    setImageUrl('');
    setIp('');
    setGpu('1x NVIDIA RTX 4090 24GB');
    setCpu('AMD Ryzen 9 7950X');
    setRam('64 GB DDR5');
    setInternalStorage('2 TB NVMe SSD');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setImageUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const bayParsed = parseBayCode(bayNumber);
    const labNorm = normalizeLab(lab);
    const updatedWs: Workstation = {
      id: editingWs ? editingWs.id : makeWorkstationId(labNorm, bayParsed),
      bayNumber: bayParsed,
      lab: labNorm,
      name: name.trim(),
      location: location.trim(),
      imageUrl: imageUrl.trim() || undefined,
      ip: ip.trim() || undefined,
      gpu: gpu.trim(),
      cpu: cpu.trim(),
      ram: ram.trim(),
      internalStorage: internalStorage.trim(),
      status: editingWs ? editingWs.status : 'available',
      isCustom: true,
    };

    onSaveWorkstation(updatedWs);
    setEditingWs(null);
    setIsCreatingNew(false);
  };

  return (
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto"
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-2xl w-full my-6 max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
            <Server className="w-5 h-5 text-blue-600 shrink-0" />
            <span>Gerenciar Baias & Características</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-5 text-xs overflow-y-auto flex-1">
          {/* Workstations List */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <span className="font-bold text-slate-800 text-xs">
                Workstations Cadastradas ({filteredWorkstations.length}
                {filterLab !== 'all' ? ` · ${workstations.length} no total` : ''})
              </span>
              <button
                type="button"
                onClick={startCreate}
                className="px-2.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md flex items-center gap-1 shadow-2xs transition-colors self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Máquina</span>
              </button>
            </div>

            <div className="mb-3 p-2.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
              <label
                htmlFor="ws-lab-filter"
                className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700"
              >
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                Filtrar por laboratório
              </label>
              <select
                id="ws-lab-filter"
                value={filterLab}
                onChange={(e) => setFilterLab(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-md bg-white text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
              >
                <option value="all">Todos os labs</option>
                {labOptions.map((id) => (
                  <option key={id} value={id}>
                    {id}
                    {isLabDisabled(id) ? ' — off no cronograma' : ''}
                  </option>
                ))}
              </select>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => setFilterLab('all')}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold border transition-colors ${
                    filterLab === 'all'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Todos
                </button>
                {labOptions.map((id) => (
                  <button
                    key={`chip-${id}`}
                    type="button"
                    onClick={() => setFilterLab(id)}
                    title={
                      isLabDisabled(id)
                        ? `“${id}” está off — ligue em Laboratórios para o cronograma`
                        : id
                    }
                    className={`px-2 py-1 rounded-md text-[10px] font-bold border transition-colors ${
                      filterLab === id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : isLabDisabled(id)
                        ? 'bg-slate-100 text-slate-400 border-slate-200'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {id}
                    {isLabDisabled(id) ? ' · off' : ''}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {filteredWorkstations.map((ws) => {
                const labOff = isLabDisabled(ws.lab);
                return (
                  <div
                    key={ws.id}
                    title={
                      labOff
                        ? `Laboratório “${normalizeLab(ws.lab)}” está desligado. Ligue-o na aba Laboratórios para aparecer no cronograma.`
                        : undefined
                    }
                    className={`p-3 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                      editingWs?.id === ws.id
                        ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-400/40'
                        : labOff
                        ? 'border-slate-200 bg-slate-100/80 opacity-60 grayscale'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <WorkstationThumbnail
                        workstation={ws}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 min-w-0 flex-wrap">
                          <span
                            className={`font-mono text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded border shrink-0 ${labTagClass(ws.lab)}`}
                          >
                            {normalizeLab(ws.lab)}
                          </span>
                          <span className="font-mono text-xs font-bold text-slate-500 shrink-0">
                            {formatBayLabel(ws.bayNumber)}
                          </span>
                          <span className="font-bold text-slate-900 text-sm truncate">
                            {ws.name}
                          </span>
                          {labOff && (
                            <span className="text-[9px] font-semibold uppercase tracking-wide text-slate-500 bg-slate-200/80 px-1.5 py-0.5 rounded shrink-0">
                              Off no cronograma
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5">
                          {ws.ip && (
                            <>
                              <span className="font-mono font-semibold text-slate-800">IP {ws.ip}</span>
                              <span>·</span>
                            </>
                          )}
                          <span className="font-semibold text-slate-800">{ws.gpu}</span>
                          <span>·</span>
                          <span>RAM: {ws.ram}</span>
                          <span>·</span>
                          <span>HD: {ws.internalStorage}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={() => startEdit(ws)}
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-300 rounded-md flex items-center gap-1 transition-colors"
                      >
                        <Edit2 className="w-3 h-3 text-slate-500" />
                        <span>Editar / Trocar Foto</span>
                      </button>
                      {workstations.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Excluir ${ws.name}?`)) {
                              onDeleteWorkstation(ws.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors"
                          title="Excluir workstation"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {filteredWorkstations.length === 0 && (
                <div className="text-center text-[11px] text-slate-500 py-6 border border-dashed border-slate-200 rounded-lg">
                  Nenhuma máquina neste laboratório.
                </div>
              )}
            </div>
          </div>

          {/* Edit / Create Form */}
          {(editingWs || isCreatingNew) && (
            <form
              onSubmit={handleSaveForm}
              className="bg-slate-50 p-4 rounded-xl border border-slate-300 space-y-4 animate-in fade-in duration-200"
            >
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Edit2 className="w-4 h-4 text-blue-600" />
                  <span>
                    {isCreatingNew
                      ? 'Cadastrar Nova Máquina'
                      : `Editar ${editingWs?.name}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingWs(null);
                    setIsCreatingNew(false);
                  }}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Bay/Code, Lab, Name & IP */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Baia / Código
                  </label>
                  <input
                    type="text"
                    value={bayNumber}
                    onChange={(e) => setBayNumber(e.target.value)}
                    placeholder="ex: 4, GIGC (opcional)"
                    className="w-full p-2 border border-slate-300 rounded bg-white text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="block text-[11px] font-semibold text-slate-700">
                      Laboratório *
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowAddLab((v) => !v)}
                      className="text-[10px] text-blue-600 hover:text-blue-800 font-medium flex items-center gap-0.5"
                    >
                      <Building2 className="w-3 h-3" />
                      {showAddLab ? 'Fechar' : 'Novo lab'}
                    </button>
                  </div>
                  {showAddLab ? (
                    <div className="flex gap-1">
                      <input
                        type="text"
                        value={newLabName}
                        onChange={(e) => setNewLabName(e.target.value)}
                        placeholder="ex: CePE-Geo"
                        className="flex-1 min-w-0 p-2 border border-slate-300 rounded bg-white text-xs font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const raw = (newLabName || '').trim();
                          if (!raw || raw.toLowerCase() === UNALLOCATED_LAB.toLowerCase()) return;
                          const next = normalizeLab(raw);
                          if (labOptions.some((l) => l.toLowerCase() === next.toLowerCase())) {
                            setLab(next);
                            setShowAddLab(false);
                            setNewLabName('');
                            return;
                          }
                          onAddLab(next);
                          setLab(next);
                          setShowAddLab(false);
                          setNewLabName('');
                        }}
                        className="px-2 py-1 bg-slate-900 text-white text-[10px] font-semibold rounded shrink-0"
                      >
                        Add
                      </button>
                    </div>
                  ) : (
                    <select
                      value={lab}
                      onChange={(e) => setLab(normalizeLab(e.target.value))}
                      className="w-full p-2 border border-slate-300 rounded bg-white text-xs font-medium"
                    >
                      {labOptions.map((id) => (
                        <option key={id} value={id}>
                          {id}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Nome de Identificação *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="ex: Workstation Alpha"
                    className="w-full p-2 border border-slate-300 rounded bg-white text-xs font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    IP da Máquina
                  </label>
                  <input
                    type="text"
                    value={ip}
                    onChange={(e) => setIp(e.target.value)}
                    placeholder="ex: 143.107.215.230"
                    className="w-full p-2 border border-slate-300 rounded bg-white text-xs font-mono"
                    inputMode="decimal"
                    autoComplete="off"
                  />
                </div>
              </div>

              {/* Dedicated Easy Photo Management */}
              <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-2.5">
                <label className="block font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-blue-600" />
                  <span>Fotinha / Imagem da Máquina</span>
                </label>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-300 bg-slate-100 flex items-center justify-center shrink-0">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[10px] font-mono text-slate-400 text-center px-1">
                        Avatar Padrão
                      </span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Carregar Foto (Celular / PC)</span>
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />

                      {imageUrl && (
                        <button
                          type="button"
                          onClick={() => setImageUrl('')}
                          className="px-2 py-1 text-slate-500 hover:text-slate-800 text-[11px] underline"
                        >
                          Limpar foto
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Hardware Specs */}
              <div className="space-y-3 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Placa de Vídeo (GPU) *
                  </label>
                  <input
                    type="text"
                    value={gpu}
                    onChange={(e) => setGpu(e.target.value)}
                    placeholder="ex: 2x NVIDIA RTX 4090 24GB"
                    className="w-full p-2 border border-slate-300 rounded bg-white text-xs font-mono"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Processador (CPU) *
                    </label>
                    <input
                      type="text"
                      value={cpu}
                      onChange={(e) => setCpu(e.target.value)}
                      placeholder="ex: AMD Ryzen Threadripper 32c"
                      className="w-full p-2 border border-slate-300 rounded bg-white text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Memória RAM *
                    </label>
                    <input
                      type="text"
                      value={ram}
                      onChange={(e) => setRam(e.target.value)}
                      placeholder="ex: 128 GB DDR5 ECC"
                      className="w-full p-2 border border-slate-300 rounded bg-white text-xs"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    HD / Storage *
                  </label>
                  <input
                    type="text"
                    value={internalStorage}
                    onChange={(e) => setInternalStorage(e.target.value)}
                    placeholder="ex: 5 TB + 16 TB + 28 TB"
                    className="w-full p-2 border border-slate-300 rounded bg-white text-xs"
                    required
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Um campo só — se houver vários discos, liste juntos (ex.: 5TB + 16TB + 28TB).
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Localização Física / Observações
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="ex: Baia 04 - Laboratório CMQ"
                    className="w-full p-2 border border-slate-300 rounded bg-white text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setEditingWs(null);
                    setIsCreatingNew(false);
                  }}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors shadow-2xs"
                >
                  {isCreatingNew ? 'Salvar Nova Máquina' : 'Salvar Alterações'}
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded transition-colors"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
};
