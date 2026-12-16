window.LeucenaI18n = (function () {
  function detectLang() {
    const saved = localStorage.getItem('leucena_lang');
    if (saved) return saved;
    const nav = (navigator.language || navigator.userLanguage || '').toLowerCase();
    if (nav.startsWith('pt')) return 'pt';
    if (nav.startsWith('es')) return 'es';
    return 'en';
  }

  let currentLang = detectLang();

  const T = {
    // ── App title ──
    'app.title': { pt: 'leucaena.earth', en: 'leucaena.earth', es: 'leucaena.earth' },
    'app.startHere': { pt: 'Comece por aqui', en: 'Start here', es: 'Comience aquí' },

    // ── Auth ──
    'auth.login': { pt: 'Entrar', en: 'Sign In', es: 'Iniciar Sesión' },
    'auth.register': { pt: 'Cadastrar', en: 'Register', es: 'Registrarse' },
    'auth.loginSubtitle': { pt: 'Faça login para editar o mapa', en: 'Sign in to edit the map', es: 'Inicie sesión para editar el mapa' },
    'auth.registerSubtitle': { pt: 'Crie uma conta para começar a mapear', en: 'Create an account to start mapping', es: 'Cree una cuenta para empezar a mapear' },
    'auth.userPlaceholder': { pt: 'joao.silva', en: 'joao.silva', es: 'joao.silva' },
    'auth.userOrEmailPlaceholder': { pt: 'Usuário ou e-mail', en: 'Username or email', es: 'Usuario o correo' },
    'auth.passPlaceholder': { pt: 'Senha', en: 'Password', es: 'Contraseña' },
    'auth.fullNamePlaceholder': { pt: 'Nome completo', en: 'Full name', es: 'Nombre completo' },
    'auth.fullNameRequired': { pt: 'Informe seu nome completo', en: 'Please enter your full name', es: 'Ingrese su nombre completo' },
    'auth.emailPlaceholder': { pt: 'seu@email.com', en: 'your@email.com', es: 'su@email.com' },
    'auth.usernameHint': { pt: 'Apenas letras minúsculas, números e ponto', en: 'Only lowercase letters, numbers, and dot', es: 'Solo letras minúsculas, números y punto' },
    'auth.usernameInvalid': { pt: 'Usuário inválido. Use apenas letras minúsculas, números e ponto (ex: joao.silva)', en: 'Invalid username. Use only lowercase letters, numbers, and dot (e.g. joao.silva)', es: 'Usuario inválido. Use solo letras minúsculas, números y punto (ej: joao.silva)' },
    'auth.usernameNeedsLetter': { pt: 'O usuário deve conter pelo menos uma letra (ex: joao.silva)', en: 'Username must contain at least one letter (e.g. joao.silva)', es: 'El usuario debe contener al menos una letra (ej: joao.silva)' },
    'auth.confirmPassPlaceholder': { pt: 'Confirmar senha', en: 'Confirm password', es: 'Confirmar contraseña' },
    'auth.passwordMismatch': { pt: 'As senhas não coincidem', en: 'Passwords do not match', es: 'Las contraseñas no coinciden' },
    'auth.termsRequired': { pt: 'Aceite os Termos de Uso para continuar', en: 'Please accept the Terms of Use to continue', es: 'Acepte los Términos de Uso para continuar' },
    'auth.termsAccept': { pt: 'Li e concordo com os ', en: 'I have read and agree to the ', es: 'He leído y acepto los ' },
    'auth.termsLink': { pt: 'Termos de Uso e Política de Privacidade', en: 'Terms of Use and Privacy Policy', es: 'Términos de Uso y Política de Privacidad' },
    'googleWelcome.title': { pt: 'Bem-vindo(a) ao leucaena.earth!', en: 'Welcome to leucaena.earth!', es: '¡Bienvenido(a) a leucaena.earth!' },
    'googleWelcome.body': { pt: 'Sua conta foi criada com sucesso usando o Google.', en: 'Your account was created successfully using Google.', es: 'Su cuenta fue creada con éxito usando Google.' },
    'googleWelcome.consent': { pt: 'Ao continuar, você confirma que leu e concorda com nossos ', en: 'By continuing, you confirm that you have read and agree to our ', es: 'Al continuar, confirma que ha leído y acepta nuestros ' },
    'googleWelcome.continue': { pt: 'Concordar e continuar', en: 'Agree and continue', es: 'Aceptar y continuar' },
    'auth.emailInvalid': { pt: 'Informe um e-mail válido', en: 'Enter a valid email', es: 'Ingrese un correo válido' },
    'auth.emailAlreadyInUse': { pt: 'Este e-mail já está em uso', en: 'This email is already in use', es: 'Este correo ya está en uso' },
    'auth.emailExistsVerified': { pt: 'Este e-mail já possui uma conta verificada.', en: 'This email already has a verified account.', es: 'Este correo ya tiene una cuenta verificada.' },
    'auth.emailExistsUnverified': { pt: 'Este e-mail já possui uma conta, mas não está verificada.', en: 'This email already has an account, but it is not verified.', es: 'Este correo ya tiene una cuenta, pero no está verificada.' },
    'auth.createAccount': { pt: 'Criar Conta', en: 'Create Account', es: 'Crear Cuenta' },
    'auth.noAccount': { pt: 'Não tem conta?', en: 'No account?', es: '¿No tiene cuenta?' },
    'auth.hasAccount': { pt: 'Já tem conta?', en: 'Already have an account?', es: '¿Ya tiene cuenta?' },
    'auth.connectionError': { pt: 'Erro de conexão. Tente novamente.', en: 'Connection error. Try again.', es: 'Error de conexión. Intente de nuevo.' },
    'auth.welcome': { pt: 'Bem-vindo, {0}!', en: 'Welcome, {0}!', es: '¡Bienvenido, {0}!' },
    'auth.disconnected': { pt: 'Desconectado', en: 'Disconnected', es: 'Desconectado' },
    'auth.loginToEdit': { pt: 'Faça login para Editar', en: 'Sign in to Edit', es: 'Inicie sesión para Editar' },
    'auth.logout': { pt: 'Sair', en: 'Logout', es: 'Salir' },
    'auth.forgotPassword': { pt: 'Esqueci minha senha', en: 'Forgot my password', es: 'Olvidé mi contraseña' },
    'auth.orSeparator': { pt: 'ou', en: 'or', es: 'o' },
    'auth.googleSignIn': { pt: 'Entrar com Google', en: 'Sign in with Google', es: 'Iniciar sesión con Google' },
    'auth.googleSignUp': { pt: 'Cadastrar com Google', en: 'Sign up with Google', es: 'Registrarse con Google' },
    'auth.verifyEmailSent': { pt: 'Um e-mail de verificação foi enviado para {0}. Verifique sua caixa de entrada e, se não encontrar, a pasta de spam ou lixo eletrônico.', en: 'A verification email was sent to {0}. Check your inbox and your spam or junk folder if you don\'t see it.', es: 'Se envió un correo de verificación a {0}. Revise su bandeja de entrada y, si no lo ve, la carpeta de spam o correo no deseado.' },
    'auth.accountDeactivated': { pt: 'Conta desativada. Entre em contato com o administrador.', en: 'Account deactivated. Contact the administrator.', es: 'Cuenta desactivada. Contacte al administrador.' },
    'auth.sessionExpired': { pt: 'Sua sessão expirou. Faça login novamente.', en: 'Your session has expired. Please log in again.', es: 'Su sesión ha expirado. Inicie sesión nuevamente.' },
    'auth.resendVerification': { pt: 'Reenviar e-mail de verificação', en: 'Resend verification email', es: 'Reenviar correo de verificación' },
    'auth.resendSuccess': { pt: 'E-mail de verificação reenviado! Confira a caixa de entrada e a pasta de spam, se necessário.', en: 'Verification email resent! Check your inbox and spam folder if needed.', es: '¡Correo de verificación reenviado! Revise la bandeja de entrada y la carpeta de spam si hace falta.' },
    'auth.verificationRequired': { pt: 'Verifique seu e-mail para poder editar o mapa. Se não recebeu, confira a pasta de spam ou lixo eletrônico.', en: 'Verify your email to edit the map. If you didn\'t receive it, check your spam or junk folder.', es: 'Verifique su correo para editar el mapa. Si no lo recibió, revise spam o correo no deseado.' },
    'auth.emailNotVerifiedAction': { pt: 'Verifique seu e-mail antes de usar esta função. Confira também a pasta de spam.', en: 'Verify your email before using this feature. Check your spam folder too.', es: 'Verifique su correo antes de usar esta función. Revise también la carpeta de spam.' },
    'auth.verifyLinkSent': { pt: 'Enviamos um link de verificação para {0}. Verifique sua caixa de entrada e a pasta de spam ou lixo eletrônico.', en: 'We sent a verification link to {0}. Check your inbox and spam or junk folder.', es: 'Enviamos un enlace de verificación a {0}. Revise su bandeja y la carpeta de spam o correo no deseado.' },
    'auth.verifyLinkRecentlySent': { pt: 'Um link de verificação já foi enviado para {0}. Verifique sua caixa de entrada e a pasta de spam, ou aguarde 2 minutos.', en: 'A verification link was already sent to {0}. Check your inbox and spam folder, or wait 2 minutes.', es: 'Ya se envió un enlace de verificación a {0}. Revise su bandeja y spam, o espere 2 minutos.' },
    'auth.accountNotVerifiedTitle': { pt: 'Conta não verificada', en: 'Account not verified', es: 'Cuenta no verificada' },
    'auth.accountNotVerifiedBody': { pt: 'Sua conta ainda não foi ativada. O link foi enviado para {0}. Verifique a caixa de entrada e o spam.', en: 'Your account is not active yet. The link was sent to {0}. Check your inbox and spam.', es: 'Su cuenta aún no está activa. El enlace se envió a {0}. Revise la bandeja de entrada y spam.' },
    'auth.unverifiedResendNeedIdentifier': { pt: 'Informe o mesmo usuário ou e-mail que você usou no cadastro.', en: 'Enter the same username or email you used to register.', es: 'Ingrese el mismo usuario o correo que usó al registrarse.' },
    'auth.noEmailContactAdmin': { pt: 'Seu cadastro não tem e-mail. Entre em contato com o administrador.', en: 'Your account has no email. Contact the administrator.', es: 'Su cuenta no tiene correo. Contacte al administrador.' },
    'auth.migrationBanner': { pt: 'Vincule sua conta ao Google para login mais rápido e seguro', en: 'Link your account to Google for faster and safer login', es: 'Vincule su cuenta a Google para un inicio de sesión más rápido y seguro' },
    'auth.migrationBannerLink': { pt: 'Vincular agora', en: 'Link now', es: 'Vincular ahora' },
    'auth.migrationBannerDismiss': { pt: 'Depois', en: 'Later', es: 'Después' },
    'profile.linkGoogle': { pt: 'Vincular conta Google', en: 'Link Google account', es: 'Vincular cuenta de Google' },
    'profile.googleLinked': { pt: 'Conta Google vinculada', en: 'Google account linked', es: 'Cuenta de Google vinculada' },
    'profile.emailNotVerified': { pt: 'E-mail não verificado', en: 'Email not verified', es: 'Correo no verificado' },
    'profile.emailVerified': { pt: 'E-mail verificado', en: 'Email verified', es: 'Correo verificado' },

    // ── Top bar ──
    'topbar.export': { pt: 'Exportar', en: 'Export', es: 'Exportar' },
    'topbar.loginToDownload': { pt: 'Faça login para baixar', en: 'Login to download', es: 'Inicie sesión para descargar' },
    'topbar.pointsGeoJSON': { pt: 'Pontos de Ocorrência (GeoJSON)', en: 'Occurrence Points (GeoJSON)', es: 'Puntos de Ocurrencia (GeoJSON)' },
    'topbar.gridGeoJSON': { pt: 'Grade SP (GeoJSON)', en: 'Grid SP (GeoJSON)', es: 'Cuadrícula SP (GeoJSON)' },
    'topbar.polygonsGeoJSON': { pt: 'Polígonos de Leucena (GeoJSON)', en: 'Leucaena Polygons (GeoJSON)', es: 'Polígonos de Leucena (GeoJSON)' },
    'topbar.onlineUsers': { pt: 'Usuários online', en: 'Online users', es: 'Usuarios en línea' },

    // ── Unlock modal ──
    'unlock.title': { pt: 'Desbloquear Célula', en: 'Unlock Cell', es: 'Desbloquear Celda' },
    'unlock.subtitle': { pt: 'Qual é o status desta célula?', en: 'What is the status of this cell?', es: '¿Cuál es el estado de esta celda?' },
    'unlock.finished': { pt: 'Finalizado', en: 'Finished', es: 'Finalizado' },
    'unlock.notFinished': { pt: 'Ainda não finalizado', en: 'Not yet finished', es: 'Aún no finalizado' },
    'unlock.finishEditing': { pt: 'Finalizar edição', en: 'Finish editing', es: 'Finalizar edición' },
    'unlock.subtitleContributor': { pt: 'Salve o progresso e libere a célula. Só a equipe pode marcar como finalizada.', en: 'Save your progress and release the cell. Only the team can mark it as finished.', es: 'Guarda el progreso y libera la celda. Solo el equipo puede marcarla como finalizada.' },
    'unlock.cancel': { pt: 'Cancelar', en: 'Cancel', es: 'Cancelar' },
    'unlock.crowdmappingNotice': { pt: 'Esta célula contém pontos de crowdmapping e só pode ser finalizada por um administrador. Você pode salvá-la como "Ainda não finalizado".', en: 'This cell contains crowdmapping points and can only be finalized by an administrator. You can save it as "Not yet finished".', es: 'Esta celda contiene puntos de crowdmapping y solo puede ser finalizada por un administrador. Puede guardarla como "Aún no finalizado".' },

    // ── Add Points modal ──
    'addPts.title': { pt: 'Modo de Inserção de Pontos', en: 'Point Insertion Mode', es: 'Modo de Inserción de Puntos' },
    'addPts.desc': {
      pt: 'Você está prestes a entrar no modo de inserção de pontos. Enquanto ativo, pressione <strong>L</strong> para adicionar um ponto de Leucena na posição do cursor.',
      en: 'You are about to enter point insertion mode. While active, press <strong>L</strong> to add a Leucaena point at the cursor position.',
      es: 'Está a punto de entrar en el modo de inserción de puntos. Mientras esté activo, presione <strong>L</strong> para agregar un punto de Leucaena en la posición del cursor.'
    },
    'addPts.descCollab': {
      pt: '<strong>Importante:</strong> Use pontos apenas para <strong>árvores isoladas</strong> de Leucena. Para aglomerados ou áreas com várias Leucenas, use <strong>polígonos</strong> — não é necessário adicionar pontos sobre polígonos já criados.<br><br>Para adicionar um ponto, <strong>clique/toque no mapa</strong> na posição desejada.',
      en: '<strong>Important:</strong> Use points only for <strong>isolated Leucaena trees</strong>. For clusters or areas with multiple Leucaena, use <strong>polygons</strong> — there is no need to add points on top of existing polygons.<br><br>To add a point, <strong>click/tap on the map</strong> at the desired position.',
      es: '<strong>Importante:</strong> Use puntos solo para <strong>árboles aislados</strong> de Leucaena. Para agrupaciones o áreas con varias Leucenas, use <strong>polígonos</strong> — no es necesario agregar puntos sobre polígonos ya creados.<br><br>Para agregar un punto, <strong>haga clic/toque en el mapa</strong> en la posición deseada.'
    },
    'addPts.confirm': { pt: 'Deseja continuar?', en: 'Do you want to continue?', es: '¿Desea continuar?' },
    'addPts.yes': { pt: 'Sim, iniciar inserção de pontos', en: 'Yes, start inserting points', es: 'Sí, comenzar inserción de puntos' },

    // ── Insertion/Deletion banners ──
    'banner.insertion': { pt: 'MODO DE INSERÇÃO DE PONTOS: Clique no mapa ou pressione L para adicionar ponto, Ctrl+Z para desfazer', en: 'POINT INSERTION MODE: Click on map or press L to add point, Ctrl+Z to undo', es: 'MODO DE INSERCIÓN DE PUNTOS: Clic en el mapa o presione L para agregar punto, Ctrl+Z para deshacer' },
    'banner.insertionCollab': { pt: 'INSERÇÃO DE PONTOS: Clique no mapa para adicionar, Ctrl+Z para desfazer', en: 'POINT INSERTION: Click on map to add, Ctrl+Z to undo', es: 'INSERCIÓN DE PUNTOS: Clic en el mapa para agregar, Ctrl+Z para deshacer' },
    'banner.insertionTouch': { pt: 'INSERÇÃO DE PONTOS: Toque no mapa para adicionar', en: 'POINT INSERTION: Tap on map to add', es: 'INSERCIÓN DE PUNTOS: Toque en el mapa para agregar' },
    'update.title': { pt: 'Nova versão disponível', en: 'New version available', es: 'Nueva versión disponible' },
    'update.message': { pt: 'A plataforma foi atualizada. Seu trabalho foi salvo automaticamente.', en: 'The platform has been updated. Your work has been saved automatically.', es: 'La plataforma fue actualizada. Su trabajo fue guardado automáticamente.' },
    'update.reloading': { pt: 'Recarregando em {0}s...', en: 'Reloading in {0}s...', es: 'Recargando en {0}s...' },
    'update.reload': { pt: 'Recarregar agora', en: 'Reload now', es: 'Recargar ahora' },
    'update.bannerTitle': { pt: 'Nova versão disponível.', en: 'New version available.', es: 'Nueva versión disponible.' },
    'update.bannerHint': { pt: 'Recarregue quando puder — seu trabalho foi salvo.', en: 'Reload when ready — your work has been saved.', es: 'Recargue cuando pueda — su trabajo fue guardado.' },
    'banner.deletion': { pt: 'MODO DE EXCLUSÃO DE PONTOS: Clique perto de um ponto para excluir, Ctrl+Z para desfazer', en: 'POINT DELETION MODE: Click near a point to delete, Ctrl+Z to undo', es: 'MODO DE ELIMINACIÓN DE PUNTOS: Haga clic cerca de un punto para eliminar, Ctrl+Z para deshacer' },
    'banner.deletionTouch': { pt: 'EXCLUSÃO DE PONTOS: Toque perto de um ponto para excluir', en: 'POINT DELETION: Tap near a point to delete', es: 'ELIMINACIÓN DE PUNTOS: Toque cerca de un punto para eliminar' },
    'banner.deletionCollab': { pt: 'MODO DE EXCLUSÃO: Apenas pontos que você adicionou. Ctrl+Z para desfazer', en: 'DELETION MODE: Only points you added. Ctrl+Z to undo', es: 'MODO DE ELIMINACIÓN: Solo puntos que agregaste. Ctrl+Z para deshacer' },
    'banner.deletionCollabTouch': { pt: 'EXCLUSÃO: Apenas pontos que você adicionou', en: 'DELETION: Only points you added', es: 'ELIMINACIÓN: Solo puntos que agregaste' },

    // ── Sidebar ──
    'sidebar.filters': { pt: 'Filtros', en: 'Filters', es: 'Filtros' },
    'sidebar.statusFilter': { pt: 'Filtro de Status', en: 'Status Filter', es: 'Filtro de Estado' },
    'sidebar.layers': { pt: 'Camadas', en: 'Layers', es: 'Capas' },
    'sidebar.gridCellsSection': { pt: 'Células da Grade', en: 'Grid Cells', es: 'Células de la Cuadrícula' },
    'sidebar.showGrid': { pt: 'Exibir grade', en: 'Show grid', es: 'Mostrar cuadrícula' },
    'sidebar.gridCells': { pt: 'Células do Grid', en: 'Grid Cells', es: 'Celdas de Grilla' },
    'sidebar.occurrencePoints': { pt: 'Pontos de Ocorrência', en: 'Occurrence Points', es: 'Puntos de Ocurrencia' },
    'sidebar.showPoints': { pt: 'Exibir pontos', en: 'Show points', es: 'Mostrar puntos' },
    'sidebar.leucenaMasks': { pt: 'Polígonos de Leucena', en: 'Leucaena Polygons', es: 'Polígonos de Leucena' },
    'sidebar.showLeucenaMasks': { pt: 'Exibir polígonos', en: 'Show polygons', es: 'Mostrar polígonos' },
    'sidebar.masksMember': { pt: 'Membros', en: 'Members', es: 'Miembros' },
    'sidebar.masksContributor': { pt: 'Colaboradores', en: 'Contributors', es: 'Colaboradores' },
    'sidebar.qcUnreviewed': { pt: 'Não revisados', en: 'Unreviewed', es: 'No revisados' },
    'sidebar.qcFlagged': { pt: 'Marcados', en: 'Flagged', es: 'Marcados' },
    'sidebar.qcRejected': { pt: 'Rejeitados', en: 'Rejected', es: 'Rechazados' },
    'sidebar.qcApproved': { pt: 'Aprovados', en: 'Approved', es: 'Aprobados' },
    'sidebar.mappedPolygons': { pt: 'Polígonos Mapeados', en: 'Mapped Polygons', es: 'Polígonos Mapeados' },
    'sidebar.layerCrowdmapping': { pt: 'Crowdmapping', en: 'Crowdmapping', es: 'Crowdmapping' },
    'sidebar.layerInaturalist': { pt: 'iNaturalist', en: 'iNaturalist', es: 'iNaturalist' },
    'sidebar.layerGbif': { pt: 'GBIF', en: 'GBIF', es: 'GBIF' },
    'sidebar.layerInsthorus': { pt: 'Instituto Horus', en: 'Instituto Horus', es: 'Instituto Horus' },
    'sidebar.layerSpecieslink': { pt: 'SpeciesLink', en: 'SpeciesLink', es: 'SpeciesLink' },
    'sidebar.layerCollaborators': { pt: 'Colaboradores', en: 'Contributors', es: 'Colaboradores' },
    'sidebar.cellInfo': { pt: 'Informações da Célula', en: 'Cell Information', es: 'Información de la Celda' },
    'sidebar.cell': { pt: 'Célula', en: 'Cell', es: 'Celda' },
    'cellSearch.title': { pt: 'Procurar célula', en: 'Search cell', es: 'Buscar celda' },
    'cellSearch.placeholder': { pt: 'ID da célula (ex.: 42 ou UF-42-1-3)', en: 'Cell ID (e.g. 42 or ST-42-1-3)', es: 'ID de celda (ej.: 42 o UF-42-1-3)' },
    'cellSearch.goTitle': { pt: 'Ir para célula', en: 'Go to cell', es: 'Ir a celda' },
    'cellSearch.notFound': { pt: 'Nenhuma célula encontrada para "{0}".', en: 'No cell found for "{0}".', es: 'No se encontró celda para "{0}".' },
    'cellSearch.unlockFirst': { pt: 'Desbloqueie a célula atual antes de ir para outra.', en: 'Unlock the current cell before navigating to another.', es: 'Desbloquea la celda actual antes de ir a otra.' },
    'cellSearch.unlockFirstMulti': { pt: 'Desbloqueie a célula atual antes de buscar várias células.', en: 'Unlock the current cell before searching multiple cells.', es: 'Desbloquea la celda actual antes de buscar varias celdas.' },
    'cellSearch.multipleFound': { pt: '{0} células encontradas.', en: '{0} cells found.', es: '{0} celdas encontradas.' },
    'sidebar.status': { pt: 'Status:', en: 'Status:', es: 'Estado:' },
    'sidebar.numpoints': { pt: 'Nº de pontos:', en: 'Nº of points:', es: 'Nº de puntos:' },
    'sidebar.masks': { pt: 'Polígonos:', en: 'Polygons:', es: 'Polígonos:' },
    'sidebar.mappedBy': { pt: 'Polígonos desenhados por:', en: 'Polygons drawn by:', es: 'Polígonos dibujados por:' },
    'sidebar.lockHistory': { pt: 'Quem abriu a célula (log):', en: 'Who opened this cell (log):', es: 'Quién abrió la celda (registro):' },
    'sidebar.maskBreakdownTitle': { pt: 'Polígonos por colaborador', en: 'Polygons per contributor', es: 'Polígonos por colaborador' },
    'sidebar.maskBreakdownLine': { pt: '{0}: {1} polígono(s), {2} ha', en: '{0}: {1} polygon(s), {2} ha', es: '{0}: {1} polígono(s), {2} ha' },
    'sidebar.finishedBy': { pt: 'Finalizado por:', en: 'Finished by:', es: 'Finalizado por:' },
    'sidebar.lockEdit': { pt: 'Bloquear e Editar', en: 'Lock & Edit', es: 'Bloquear y Editar' },
    'sidebar.qcReviewCell': { pt: 'Modo Revisão', en: 'Review Mode', es: 'Modo Revisión' },
    'sidebar.unlockCell': { pt: 'Desbloquear célula', en: 'Unlock cell', es: 'Desbloquear celda' },
    'sidebar.onlineUsers': { pt: 'Usuários Online', en: 'Online Users', es: 'Usuarios en Línea' },
    'sidebar.chooseState': { pt: 'Escolha um estado para visualizar detalhes do mapeamento', en: 'Choose a state to view mapping details', es: 'Elija un estado para ver detalles del mapeo' },
    'sidebar.chooseCountry': { pt: 'Escolha um país no mapa ou no seletor para começar a mapear', en: 'Choose a country on the map or in the picker to start mapping', es: 'Elija un país en el mapa o en el selector para empezar a mapear' },
    'sidebar.chooseStateBtn': { pt: 'Selecionar região', en: 'Select region', es: 'Seleccionar región' },
    'sidebar.brazilOverviewTitle': { pt: 'Visão geral por estado', en: 'Per-state overview', es: 'Visión general por estado' },
    'sidebar.worldOverviewTitle': { pt: 'Visão geral por país', en: 'Per-country overview', es: 'Visión general por país' },
    'sidebar.worldTotalCountries': { pt: 'Países', en: 'Countries', es: 'Países' },
    'sidebar.brazilTotalArea': { pt: 'Área mapeada', en: 'Mapped area', es: 'Área mapeada' },
    'sidebar.brazilTotalPolys': { pt: 'Polígonos', en: 'Polygons', es: 'Polígonos' },
    'sidebar.brazilTotalCells': { pt: 'Células', en: 'Cells', es: 'Celdas' },
    'sidebar.brazilTotalFinished': { pt: 'Finalizadas', en: 'Finished', es: 'Finalizadas' },
    'sidebar.brazilSortBy': { pt: 'Ordenar:', en: 'Sort:', es: 'Ordenar:' },
    'sidebar.brazilSortArea': { pt: 'Área mapeada', en: 'Mapped area', es: 'Área mapeada' },
    'sidebar.brazilSortPolys': { pt: 'Polígonos', en: 'Polygons', es: 'Polígonos' },
    'sidebar.brazilSortPct': { pt: '% Finalizado', en: '% Finished', es: '% Finalizado' },
    'sidebar.brazilSortPoints': { pt: 'Pontos', en: 'Points', es: 'Puntos' },
    'sidebar.brazilSortName': { pt: 'Nome', en: 'Name', es: 'Nombre' },
    'sidebar.brazilLoading': { pt: 'Carregando estatísticas…', en: 'Loading statistics…', es: 'Cargando estadísticas…' },
    'sidebar.brazilNoData': { pt: 'Sem dados de mapeamento ainda', en: 'No mapping data yet', es: 'Sin datos de mapeo aún' },
    'sidebar.brazilStateRowTitle': { pt: 'Abrir mapa de {name}', en: 'Open map of {name}', es: 'Abrir mapa de {name}' },

    // ── Global / Earth Region Picker & Welcome ──
    'regionPicker.title': { pt: 'Escolha uma região', en: 'Choose a region', es: 'Elija una región' },
    'regionPicker.tabBrazil': { pt: 'Brasil', en: 'Brazil', es: 'Brasil' },
    'regionPicker.tabWorld': { pt: 'Mundo / Países', en: 'World / Countries', es: 'Mundo / Países' },
    'regionPicker.searchPlaceholder': { pt: 'Buscar estado ou país (PT, EN, ES, FR, DE, nativo)...', en: 'Search state or country (PT, EN, ES, FR, DE, native)...', es: 'Buscar estado o país (PT, EN, ES, FR, DE, nativo)...' },
    'regionPicker.wholeBrazil': { pt: 'Brasil inteiro', en: 'All of Brazil', es: 'Todo Brasil' },
    'regionPicker.wholeWorld': { pt: 'Mundo inteiro', en: 'Whole World', es: 'Mundo entero' },
    'regionPicker.worldChip': { pt: 'Mundo', en: 'World', es: 'Mundo' },
    'regionPicker.useLocation': { pt: 'Usar minha localização', en: 'Use my location', es: 'Usar mi ubicación' },
    'regionPicker.noResults': { pt: 'Nenhum país ou estado encontrado', en: 'No country or state found', es: 'No se encontró país ni estado' },
    'regionPicker.continent.south_america': { pt: 'América do Sul', en: 'South America', es: 'América del Sur' },
    'regionPicker.continent.central_america_caribbean': { pt: 'América Central e Caribe', en: 'Central America & Caribbean', es: 'América Central y Caribe' },
    'regionPicker.continent.north_america': { pt: 'América do Norte', en: 'North America', es: 'América del Norte' },
    'regionPicker.continent.africa': { pt: 'África', en: 'Africa', es: 'África' },
    'regionPicker.continent.asia_middle_east': { pt: 'Ásia e Oriente Médio', en: 'Asia & Middle East', es: 'Asia y Oriente Medio' },
    'regionPicker.continent.europe_med': { pt: 'Europa Mediterrânea', en: 'Mediterranean Europe', es: 'Europa Mediterránea' },
    'regionPicker.continent.oceania': { pt: 'Oceania', en: 'Oceania', es: 'Oceanía' },
    'worldWelcome.title': { pt: 'Bem-vindo ao leucaena.earth', en: 'Welcome to leucaena.earth', es: 'Bienvenido a leucaena.earth' },
    'worldWelcome.subtitle': { pt: 'Escolha se deseja acessar o seu país ou visualizar o mundo inteiro:', en: 'Choose whether to explore your country or view the whole world:', es: 'Elija si desea explorar su país o ver el mundo entero:' },
    'worldWelcome.subtitleUnsupported': { pt: 'O mapeamento de leucena abrange regiões tropicais, subtropicais e mediterrâneas. Escolha o mundo inteiro ou um país para começar:', en: 'Leucaena mapping covers tropical, subtropical, and warm Mediterranean regions. Choose the whole world or a country to begin:', es: 'El mapeo de leucena cubre regiones tropicales, subtropicales y mediterráneas cálidas. Elija el mundo entero o un país para comenzar:' },
    'worldWelcome.accessCountry': { pt: 'Acessar em {0}', en: 'Explore {0}', es: 'Explorar {0}' },
    'worldWelcome.orSearch': { pt: 'Ou digite qualquer país', en: 'Or type any country', es: 'O escriba cualquier país' },
    'worldWelcome.searchPlaceholder': { pt: 'Digite o país (PT, EN, ES, FR, DE ou língua materna)...', en: 'Type country (PT, EN, ES, FR, DE or native name)...', es: 'Escriba el país (PT, EN, ES, FR, DE o nombre nativo)...' },
    'map.unitCell': { pt: 'célula', en: 'cell', es: 'celda' },
    'map.unitCells': { pt: 'células', en: 'cells', es: 'celdas' },
    'map.unitPolygon': { pt: 'polígono', en: 'polygon', es: 'polígono' },
    'map.unitPolygons': { pt: 'polígonos', en: 'polygons', es: 'polígonos' },
    'map.unitMask': { pt: 'ocorrência', en: 'polygon', es: 'polígono' },
    'map.unitMasks': { pt: 'ocorrências', en: 'polygons', es: 'polígonos' },
    'map.geoCountryDetected': { pt: 'País detectado: {0}', en: 'Country detected: {0}', es: 'País detectado: {0}' },
    'map.geoSwitchingCountry': { pt: 'Carregando {0}...', en: 'Loading {0}...', es: 'Cargando {0}...' },
    'map.geoOutsideSupported': { pt: 'Sua localização está fora dos países tropicais/subtropicais mapeados. Exibindo o mundo inteiro.', en: 'Your location is outside the mapped tropical/subtropical countries. Showing the whole world.', es: 'Su ubicación está fuera de los países tropicales/subtropicales mapeados. Mostrando el mundo entero.' },

    // ── City Search (Google Maps API) ──
    'citySearch.placeholder': { pt: 'Buscar cidade...', en: 'Search city...', es: 'Buscar ciudad...' },
    'citySearch.openTitle': { pt: 'Buscar cidade', en: 'Search city', es: 'Buscar ciudad' },
    'citySearch.noResults': { pt: 'Nenhuma cidade encontrada', en: 'No city found', es: 'No se encontró ninguna ciudad' },
    'citySearch.outsideLocked': { pt: 'Desbloqueie a área atual para navegar para outra região.', en: 'Unlock the current area to navigate outside it.', es: 'Desbloquee el área actual para navegar fuera de ella.' },
    'citySearch.switchedRegion': { pt: 'Navegando para {0}...', en: 'Navigating to {0}...', es: 'Navegando a {0}...' },

    // ── Phase 6 — QC review (admin) ──
    'qc.reviewBtnTitle': { pt: 'Modo Revisão de Polígonos', en: 'Polygon QC Review Mode', es: 'Modo de Revisión de Polígonos' },
    'qc.pickerTitle': { pt: 'Modo Revisão de Polígonos', en: 'Polygon QC Review Mode', es: 'Modo de Revisión de Polígonos' },
    'qc.pickerHint': { pt: 'Escolha uma célula para revisar os polígonos enviados por colaboradores.', en: 'Pick a cell to review polygons submitted by contributors.', es: 'Elija una celda para revisar los polígonos enviados por colaboradores.' },
    'qc.statusFilter': { pt: 'Status:', en: 'Status:', es: 'Estado:' },
    'qc.status.unreviewed': { pt: 'Não revisados', en: 'Unreviewed', es: 'No revisados' },
    'qc.status.approved': { pt: 'Aprovados', en: 'Approved', es: 'Aprobados' },
    'qc.status.flagged': { pt: 'Marcados', en: 'Flagged', es: 'Marcados' },
    'qc.status.rejected': { pt: 'Rejeitados', en: 'Rejected', es: 'Rechazados' },
    'qc.pickerEmpty': { pt: 'Nenhuma célula com polígonos para esse status.', en: 'No cells with polygons in this status.', es: 'Ninguna celda con polígonos en ese estado.' },
    'qc.scopeBrazil': { pt: 'Mostrando células do Brasil inteiro', en: 'Showing cells from all of Brazil', es: 'Mostrando celdas de todo Brasil' },
    'qc.scopeWorld': { pt: 'Mostrando células do mundo inteiro', en: 'Showing cells from the whole world', es: 'Mostrando celdas de todo el mundo' },
    'qc.scopeState': { pt: 'Mostrando apenas células de {uf}', en: 'Showing only cells from {uf}', es: 'Mostrando solo celdas de {uf}' },
    'qc.stateOf': { pt: 'Estado', en: 'State', es: 'Estado' },
    'qc.loading': { pt: 'Carregando…', en: 'Loading…', es: 'Cargando…' },
    'qc.loadError': { pt: 'Erro ao carregar dados.', en: 'Failed to load data.', es: 'Error al cargar datos.' },
    'qc.saveError': { pt: 'Erro ao salvar revisão.', en: 'Failed to save review.', es: 'Error al guardar la revisión.' },
    'qc.noPolygons': { pt: 'Sem polígonos pendentes nesta célula.', en: 'No pending polygons in this cell.', es: 'Sin polígonos pendientes en esta celda.' },
    'qc.endOfQueue': { pt: 'Fim da fila desta célula.', en: 'End of queue for this cell.', es: 'Fin de la cola de esta celda.' },
    'qc.pendingOne': { pt: 'pendente', en: 'pending', es: 'pendiente' },
    'qc.pendingMany': { pt: 'pendentes', en: 'pending', es: 'pendientes' },
    'qc.since': { pt: 'desde', en: 'since', es: 'desde' },
    'qc.cellLabel': { pt: 'Célula', en: 'Cell', es: 'Celda' },
    'qc.creator': { pt: 'Autor:', en: 'Author:', es: 'Autor:' },
    'qc.area': { pt: 'Área:', en: 'Area:', es: 'Área:' },
    'qc.areaAtFocus': { pt: 'Referência ao focar', en: 'Baseline when focused', es: 'Referencia al enfocar' },
    'qc.statusLabel': { pt: 'Status:', en: 'Status:', es: 'Estado:' },
    'qc.exit': { pt: 'Sair do modo revisão (Esc)', en: 'Exit review mode (Esc)', es: 'Salir del modo revisión (Esc)' },
    'qc.prev': { pt: 'Anterior (←)', en: 'Previous (←)', es: 'Anterior (←)' },
    'qc.next': { pt: 'Próximo (→)', en: 'Next (→)', es: 'Siguiente (→)' },
    'qc.flag': { pt: 'Marcar para revisão futura (F)', en: 'Flag for later review (F)', es: 'Marcar para revisión posterior (F)' },
    'qc.flagBtn': { pt: 'Marcar', en: 'Flag', es: 'Marcar' },
    'qc.reject': { pt: 'Rejeitar (R)', en: 'Reject (R)', es: 'Rechazar (R)' },
    'qc.rejectBtn': { pt: 'Rejeitar', en: 'Reject', es: 'Rechazar' },
    'qc.approve': { pt: 'Aprovar (A)', en: 'Approve (A)', es: 'Aprobar (A)' },
    'qc.approveBtn': { pt: 'Aprovar', en: 'Approve', es: 'Aprobar' },
    'qc.unreview': { pt: 'Devolver para a fila (status pendente)', en: 'Send back to queue (pending status)', es: 'Devolver a la cola (estado pendiente)' },
    'qc.undo': { pt: 'Desfazer última edição (Ctrl+Z)', en: 'Undo last edit (Ctrl+Z)', es: 'Deshacer última edición (Ctrl+Z)' },
    'qc.undoBtn': { pt: 'Desfazer', en: 'Undo', es: 'Deshacer' },
    'qc.undone': { pt: 'Edição desfeita.', en: 'Edit undone.', es: 'Edición deshecha.' },
    'qc.hole': { pt: 'Adicionar buraco no polígono', en: 'Add hole to polygon', es: 'Agregar agujero al polígono' },
    'qc.holeBtn': { pt: 'Buraco', en: 'Hole', es: 'Agujero' },
    'qc.removeVertex': { pt: 'Clique num vértice para removê-lo', en: 'Click a vertex to remove it', es: 'Clic en un vértice para eliminarlo' },
    'qc.removeVertexBtn': { pt: 'Remover vértice', en: 'Remove vertex', es: 'Eliminar vértice' },
    'qc.cellOnly': { pt: 'Mostrar só os polígonos desta célula (C)', en: 'Show only this cell\'s polygons (C)', es: 'Mostrar solo los polígonos de esta celda (C)' },
    'qc.cellOnlyBtn': { pt: 'Só esta célula', en: 'This cell only', es: 'Solo esta celda' },
    'qc.streetview': { pt: 'Street View (Shift+S) — clique nas linhas azuis do mapa', en: 'Street View (Shift+S) — click the blue coverage lines on the map', es: 'Street View (Shift+S) — haz clic en las líneas azules del mapa' },
    'qc.streetviewBtn': { pt: 'Street View', en: 'Street View', es: 'Street View' },
    'qc.vertexClickHint': { pt: 'Clique exatamente em cima de um vértice (alça) do polígono.', en: 'Click directly on a polygon vertex handle.', es: 'Haz clic justo sobre un vértice (asa) del polígono.' },
    'qc.vertexMin3': { pt: 'O polígono precisa de ao menos 3 vértices.', en: 'Polygon needs at least 3 vertices.', es: 'El polígono necesita al menos 3 vértices.' },
    'qc.vertexRemoveHint': { pt: 'Clique em qualquer vértice para removê-lo. Clique fora dele (ou de novo no botão) para sair.', en: 'Click any vertex to remove it. Click outside (or the button again) to exit.', es: 'Haz clic en cualquier vértice para eliminarlo. Haz clic afuera (o el botón de nuevo) para salir.' },
    'qc.notesLabel': { pt: 'Notas:', en: 'Notes:', es: 'Notas:' },
    'qc.notesPlaceholder': { pt: 'Anotações opcionais sobre esta revisão', en: 'Optional notes about this review', es: 'Notas opcionales sobre esta revisión' },
    'qc.approved': { pt: 'Polígono aprovado.', en: 'Polygon approved.', es: 'Polígono aprobado.' },
    'qc.flagged': { pt: 'Polígono marcado para revisão futura.', en: 'Polygon flagged for later review.', es: 'Polígono marcado para revisión posterior.' },
    'qc.rejected': { pt: 'Polígono rejeitado.', en: 'Polygon rejected.', es: 'Polígono rechazado.' },
    'qc.reset': { pt: 'Polígono devolvido para a fila.', en: 'Polygon returned to queue.', es: 'Polígono devuelto a la cola.' },
    'qc.confirmReject': { pt: 'Tem certeza que quer rejeitar este polígono?', en: 'Are you sure you want to reject this polygon?', es: '¿Seguro que quiere rechazar este polígono?' },
    'qc.geometrySaved': { pt: 'Geometria salva.', en: 'Geometry saved.', es: 'Geometría guardada.' },
    'qc.revertedNoSave': { pt: 'Edições não salvas foram descartadas.', en: 'Unsaved edits were discarded.', es: 'Las ediciones no guardadas fueron descartadas.' },
    'sidebar.mobilePanelTitle': { pt: 'Painel', en: 'Panel', es: 'Panel' },
    'sidebar.closePanel': { pt: 'Fechar painel', en: 'Close panel', es: 'Cerrar panel' },
    'sidebar.mappingProgress': { pt: 'Progresso', en: 'Progress', es: 'Progreso' },
    'sidebar.progressFinished': { pt: 'Finalizado', en: 'Finished', es: 'Finalizado' },
    'sidebar.progressMapping': { pt: 'Mapeando', en: 'Mapping', es: 'Mapeando' },
    'sidebar.progressToMap': { pt: 'A mapear', en: 'To map', es: 'Por mapear' },

    // ── Status labels ──
    'status.not_yet_finished': { pt: 'Ainda não finalizado', en: 'Not yet finished', es: 'Aún no finalizado' },
    'status.in_use': { pt: 'Célula em Uso', en: 'Cell in Use', es: 'Celda en Uso' },
    'status.mapping': { pt: 'Mapeando', en: 'Mapping', es: 'Mapeando' },
    'status.no_points': { pt: 'Sem pontos', en: 'No points', es: 'Sin puntos' },
    'status.finished': { pt: 'Finalizado', en: 'Finished', es: 'Finalizado' },

    // ── Toolbar ──
    'tool.select': { pt: 'Selecionar', en: 'Select', es: 'Seleccionar' },
    'tool.unlock': { pt: 'Desbloquear', en: 'Unlock', es: 'Desbloquear' },
    'tool.streetview': { pt: 'Street View (Shift+S)', en: 'Street View (Shift+S)', es: 'Street View (Shift+S)' },
    'tool.streetviewDisabledHint': {
      pt: 'Faça login e bloqueie uma célula para edição para usar o Street View.',
      en: 'Log in and lock a cell for editing to use Street View.',
      es: 'Inicie sesión y bloquee una celda para editar para usar Street View.'
    },
    'tool.map': { pt: 'Mapa', en: 'Map', es: 'Mapa' },
    'tool.satellite': { pt: 'Satélite', en: 'Satellite', es: 'Satélite' },
    'tool.labels': { pt: 'Rótulos', en: 'Labels', es: 'Etiquetas' },
    'tool.labelsTooltip': { pt: 'Mostrar ou ocultar nomes de ruas e lugares (modo satélite)', en: 'Show or hide street and place names (satellite mode)', es: 'Mostrar u ocultar calles y lugares (modo satélite)' },
    'tool.labelsReenableHint': { pt: 'Clique aqui para voltar a mostrar os rótulos', en: 'Click here to show labels again', es: 'Haga clic aquí para volver a mostrar las etiquetas' },
    'tool.addPoints': { pt: 'Add Pontos', en: 'Add Points', es: 'Agregar Puntos' },
    'tool.delPoints': { pt: 'Remover Pontos', en: 'Remove Points', es: 'Remover Puntos' },
    'tool.sectionPoly': { pt: 'Polígonos', en: 'Polygons', es: 'Polígonos' },
    'tool.sectionPoints': { pt: 'Pontos', en: 'Points', es: 'Puntos' },
    'tool.sectionUtils': { pt: 'Utilitários', en: 'Utilities', es: 'Utilidades' },
    'tool.draw': { pt: 'Desenhar Polígono (Shift+C)', en: 'Draw Polygon (Shift+C)', es: 'Dibujar Polígono (Shift+C)' },
    'tool.drawTouch': { pt: 'Desenhar Polígono', en: 'Draw Polygon', es: 'Dibujar Polígono' },
    'tool.drawShort': { pt: 'Desenhar', en: 'Draw', es: 'Dibujar' },
    'tool.edit': { pt: 'Editar Polígono (Shift+E)', en: 'Edit Polygon (Shift+E)', es: 'Editar Polígono (Shift+E)' },
    'tool.editTouch': { pt: 'Editar Polígono', en: 'Edit Polygon', es: 'Editar Polígono' },
    'tool.editShort': { pt: 'Editar', en: 'Edit', es: 'Editar' },
    'tool.deletePoly': { pt: 'Excluir Polígono (Shift+D)', en: 'Delete Polygon (Shift+D)', es: 'Eliminar Polígono (Shift+D)' },
    'tool.deletePolyTouch': { pt: 'Excluir Polígono', en: 'Delete Polygon', es: 'Eliminar Polígono' },
    'tool.deletePolyShort': { pt: 'Excluir', en: 'Delete', es: 'Eliminar' },
    'tool.hole': { pt: 'Criar Buraco (Shift+H)', en: 'Hole Tool (Shift+H)', es: 'Crear Agujero (Shift+H)' },
    'tool.holeTouch': { pt: 'Criar Buraco', en: 'Hole Tool', es: 'Crear Agujero' },
    'tool.holeShort': { pt: 'Buraco', en: 'Hole', es: 'Agujero' },
    'tool.undo': { pt: 'Desfazer (Ctrl+Z)', en: 'Undo (Ctrl+Z)', es: 'Deshacer (Ctrl+Z)' },
    'tool.undoTouch': { pt: 'Desfazer', en: 'Undo', es: 'Deshacer' },
    'tool.undoShort': { pt: 'Desfazer', en: 'Undo', es: 'Deshacer' },
    'tool.finishDraw': { pt: 'Finalizar desenho', en: 'Finish drawing', es: 'Finalizar dibujo' },
    'tool.finishDrawShort': { pt: 'Finalizar', en: 'Finish', es: 'Finalizar' },
    'tool.home': { pt: 'Visão inicial', en: 'Initial view', es: 'Vista inicial' },
    'tool.zoomIn': { pt: 'Zoom +', en: 'Zoom +', es: 'Zoom +' },
    'tool.zoomOut': { pt: 'Zoom -', en: 'Zoom -', es: 'Zoom -' },
    'map.myLocation': { pt: 'Minha localização', en: 'My location', es: 'Mi ubicación' },
    'map.youAreHere': { pt: 'Você está aqui', en: 'You are here', es: 'Usted está aquí' },
    'map.geoNotSupported': { pt: 'Geolocalização não suportada neste navegador', en: 'Geolocation not supported in this browser', es: 'Geolocalización no soportada en este navegador' },
    'map.geoDenied': { pt: 'Permissão de localização negada. Ative nas configurações do navegador.', en: 'Location permission denied. Enable it in browser settings.', es: 'Permiso de ubicación denegado. Actívelo en la configuración del navegador.' },
    'map.geoError': { pt: 'Não foi possível obter sua localização. Verifique as permissões do navegador.', en: 'Could not get your location. Check browser permissions.', es: 'No se pudo obtener su ubicación. Verifique los permisos del navegador.' },
    'map.geoOutsideBrazil': { pt: 'Sua localização está fora do Brasil. Exibindo o mapa completo.', en: 'Your location is outside Brazil. Showing the full map.', es: 'Su ubicación está fuera de Brasil. Mostrando el mapa completo.' },
    'map.geoSwitchingState': { pt: 'Você está em {0}. Alterando para este estado...', en: 'You are in {0}. Switching to this state...', es: 'Usted está en {0}. Cambiando a este estado...' },
    'map.geoNoCellFound': { pt: 'Não há célula de mapeamento na sua localização.', en: 'No mapping cell at your location.', es: 'No hay celda de mapeo en su ubicación.' },
    'map.geoStateDetected': { pt: 'Estado detectado: {0}', en: 'State detected: {0}', es: 'Estado detectado: {0}' },
    'map.geoPickerOutsideBrazil': { pt: 'Sua localização está fora do Brasil.', en: 'Your location is outside Brazil.', es: 'Su ubicación está fuera de Brasil.' },
    'map.stateTooltipPoints': { pt: '{0} pontos registrados', en: '{0} registered points', es: '{0} puntos registrados' },

    // ── Legend ──
    'legend.title': { pt: 'Legenda', en: 'Legend', es: 'Leyenda' },
    'legend.toggleTooltip': { pt: 'Abrir ou fechar a legenda', en: 'Open or close the legend', es: 'Abrir o cerrar la leyenda' },
    'legend.expandHint': { pt: 'Clique para ver a legenda de novo', en: 'Click to show the legend again', es: 'Haga clic para ver la leyenda de nuevo' },
    'legend.cells': { pt: 'Células', en: 'Cells', es: 'Celdas' },
    'legend.leucenaPoints': { pt: 'Pontos de Leucena', en: 'Leucaena Points', es: 'Puntos de Leucaena' },
    'legend.leucenaMask': { pt: 'Polígono de Leucena', en: 'Leucaena Polygon', es: 'Polígono de Leucena' },
    'legend.validPoint': { pt: 'Válido', en: 'Valid', es: 'Válido' },
    'legend.invalidPoint': { pt: 'Inválido', en: 'Invalid', es: 'Inválido' },
    'legend.doubtPoint': { pt: 'Incerto', en: 'Uncertain', es: 'Incierto' },
    'legend.layerStrokes': { pt: 'Contorno = Base de Dados', en: 'Stroke = Data Source', es: 'Contorno = Base de Datos' },
    'legend.mappedPolygon': { pt: 'Polígono mapeado', en: 'Mapped polygon', es: 'Polígono mapeado' },

    // ── Guide modal ──
    'guide.back': { pt: 'Voltar', en: 'Back', es: 'Volver' },
    'guide.subtitle': { pt: 'Selecione uma opção para saber mais sobre o projeto e como contribuir.', en: 'Select an option to learn more about the project and how to contribute.', es: 'Seleccione una opción para saber más sobre el proyecto y cómo contribuir.' },
    'guide.docs': { pt: 'Documentação', en: 'Documentation', es: 'Documentación' },
    'guide.docsDesc': { pt: 'Sobre o projeto, pesquisador e objetivos da plataforma', en: 'About the project, researcher and platform objectives', es: 'Sobre el proyecto, investigador y objetivos de la plataforma' },
    'guide.leucena': { pt: 'O que é Leucena?', en: 'What is Leucaena?', es: '¿Qué es la Leucaena?' },
    'guide.leucenaDesc': { pt: 'Identificação visual, história e por que é invasora', en: 'Visual identification, history and why it is invasive', es: 'Identificación visual, historia y por qué es invasora' },
    'guide.cartilhas': { pt: 'Cartilhas', en: 'Guides', es: 'Guías' },
    'guide.cartilhasDesc': { pt: 'PDFs de identificação e controle da leucena (GADE/ESALQ)', en: 'PDFs on leucaena identification and control (GADE/ESALQ)', es: 'PDFs de identificación y control de la leucaena (GADE/ESALQ)' },
    'guide.howto': { pt: 'Como mapear', en: 'How to map', es: 'Cómo mapear' },
    'guide.howtoDesc': { pt: 'Passo a passo para contribuir com o mapeamento', en: 'Step by step to contribute to the mapping', es: 'Paso a paso para contribuir con el mapeo' },
    'guide.media': { pt: 'Mídia', en: 'Media', es: 'Medios' },
    'guide.mediaDesc': { pt: 'Notícias e referências sobre erradicação de leucena', en: 'News and references on leucaena eradication', es: 'Noticias y referencias sobre erradicación de leucaena' },
    'guide.mediaNews': { pt: 'Notícias e reportagens', en: 'News and reports', es: 'Noticias y reportajes' },
    'guide.mediaRefs': { pt: 'Referências científicas (Instituto Hórus)', en: 'Scientific references (Instituto Hórus)', es: 'Referencias científicas (Instituto Hórus)' },
    'guide.collaborate': { pt: 'Seja Colaborador', en: 'Become a Collaborator', es: 'Sea Colaborador' },
    'guide.collaborateDesc': { pt: 'Como se cadastrar e contribuir com o mapeamento', en: 'How to register and contribute to the mapping', es: 'Cómo registrarse y contribuir con el mapeo' },
    'guide.about': { pt: 'Quem Somos', en: 'About Us', es: 'Quiénes Somos' },
    'guide.aboutDesc': { pt: 'Conheça os idealizadores e colaboradores do projeto', en: 'Meet the creators and collaborators of the project', es: 'Conozca a los creadores y colaboradores del proyecto' },

    // ── Tester ──
    'tester.title': { pt: 'Modo de Teste', en: 'Test Mode', es: 'Modo de Prueba' },
    'tester.desc': { pt: 'Escolha o perfil que deseja testar na plataforma:', en: 'Choose the profile you want to test on the platform:', es: 'Elija el perfil que desea probar en la plataforma:' },
    'tester.roleMember': { pt: 'Membro', en: 'Member', es: 'Miembro' },
    'tester.roleContributor': { pt: 'Colaborador', en: 'Contributor', es: 'Colaborador' },
    'tester.switched': { pt: 'Perfil alterado para {0}', en: 'Profile switched to {0}', es: 'Perfil cambiado a {0}' },
    'tester.switchRole': { pt: 'Trocar perfil de teste', en: 'Switch test profile', es: 'Cambiar perfil de prueba' },
    'tester.copyLogs': { pt: 'Copiar logs (5 min)', en: 'Copy logs (5 min)', es: 'Copiar logs (5 min)' },
    'tester.logsCopied': { pt: '{0} eventos copiados para a área de transferência', en: '{0} events copied to clipboard', es: '{0} eventos copiados al portapapeles' },

    // ── Admin ──
    'admin.usersTitle': { pt: 'Painel da Equipe', en: 'Team Panel', es: 'Panel del Equipo' },
    'admin.changePassword': { pt: 'Alterar Senha', en: 'Change Password', es: 'Cambiar Contraseña' },
    'admin.deactivateUser': { pt: 'Desativar', en: 'Deactivate', es: 'Desactivar' },
    'admin.reactivateUser': { pt: 'Reativar', en: 'Reactivate', es: 'Reactivar' },
    'admin.permanentDelete': { pt: 'Excluir permanente', en: 'Permanent delete', es: 'Eliminar permanente' },
    'admin.confirmDeactivate': { pt: 'Desativar o usuário "{0}"? Ele não poderá mais fazer login, mas seus dados e contribuições serão preservados.', en: 'Deactivate user "{0}"? They will no longer be able to log in, but their data and contributions will be preserved.', es: 'Desactivar al usuario "{0}"? No podrá iniciar sesión, pero sus datos y contribuciones se conservarán.' },
    'admin.confirmPermanentDelete': { pt: 'EXCLUIR PERMANENTEMENTE o usuário "{0}"? Esta ação é irreversível. Os polígonos serão transferidos para o usuário "deleted".', en: 'PERMANENTLY DELETE user "{0}"? This action is irreversible. Polygons will be transferred to the "deleted" user.', es: 'ELIMINAR PERMANENTEMENTE al usuario "{0}"? Esta acción es irreversible. Los polígonos serán transferidos al usuario "deleted".' },
    'admin.permanentDeleteModalTitle': { pt: 'Excluir usuário permanentemente', en: 'Permanently delete user', es: 'Eliminar usuario permanentemente' },
    'admin.permanentDeleteModalWarning': { pt: 'Esta ação é irreversível. O usuário "{0}" será removido; polígonos passam para "deleted".', en: 'This is irreversible. User "{0}" will be removed; polygons are reassigned to "deleted".', es: 'Es irreversible. El usuario "{0}" será eliminado; los polígonos pasan a "deleted".' },
    'admin.permanentDeleteTypeInstruction': { pt: 'Digite exatamente o texto abaixo para confirmar:', en: 'Type the text below exactly to confirm:', es: 'Escriba exactamente el texto siguiente para confirmar:' },
    'admin.permanentDeleteExpectedPhrase': { pt: 'EXCLUIR PERMANENTEMENTE {0}', en: 'PERMANENTLY DELETE {0}', es: 'ELIMINAR PERMANENTEMENTE {0}' },
    'admin.permanentDeleteModalCancel': { pt: 'Cancelar', en: 'Cancel', es: 'Cancelar' },
    'admin.permanentDeleteConfirmBtn': { pt: 'Excluir permanentemente', en: 'Delete permanently', es: 'Eliminar permanentemente' },
    'admin.permanentDeletePhraseMismatch': { pt: 'O texto não confere. Copie e digite exatamente como mostrado.', en: 'The text does not match. Copy and type it exactly as shown.', es: 'El texto no coincide. Cópielo y escríbalo exactamente como se muestra.' },
    'admin.founderMake': { pt: 'Clique para tornar Idealizador', en: 'Click to make Founder', es: 'Clic para hacer Idealizador' },
    'admin.founderRemove': { pt: 'Clique para remover Idealizador', en: 'Click to remove Founder', es: 'Clic para quitar Idealizador' },
    'admin.founderConfirmMake': { pt: 'Deseja tornar "{0}" um Idealizador do projeto?', en: 'Make "{0}" a project Founder?', es: '¿Convertir a "{0}" en Idealizador del proyecto?' },
    'admin.founderConfirmRemove': { pt: 'Deseja remover "{0}" como Idealizador?', en: 'Remove "{0}" as Founder?', es: '¿Quitar a "{0}" como Idealizador?' },
    'admin.founderUpdated': { pt: 'Idealizador atualizado', en: 'Founder updated', es: 'Idealizador actualizado' },
    'admin.userDeactivated': { pt: 'Usuário desativado', en: 'User deactivated', es: 'Usuario desactivado' },
    'admin.userReactivated': { pt: 'Usuário reativado', en: 'User reactivated', es: 'Usuario reactivado' },
    'admin.batchSelectAll': { pt: 'Selecionar todos', en: 'Select all', es: 'Seleccionar todos' },
    'admin.batchDeselectAll': { pt: 'Limpar seleção', en: 'Clear selection', es: 'Limpiar selección' },
    'admin.batchSelected': { pt: '{0} selecionado(s)', en: '{0} selected', es: '{0} seleccionado(s)' },
    'admin.searchPlaceholder': { pt: 'Buscar colaborador...', en: 'Search collaborator...', es: 'Buscar colaborador...' },
    'admin.sortLabel': { pt: 'Ordenar', en: 'Sort', es: 'Ordenar' },
    'admin.sortAlpha': { pt: 'A → Z (alfabética)', en: 'A → Z (alphabetical)', es: 'A → Z (alfabética)' },
    'admin.sortPolygonsDesc': { pt: 'Mais polígonos', en: 'Most polygons', es: 'Más polígonos' },
    'admin.sortAreaDesc': { pt: 'Maior área (ha)', en: 'Largest area (ha)', es: 'Mayor área (ha)' },
    'admin.searchResult': { pt: '{0} de {1} colaboradores', en: '{0} of {1} collaborators', es: '{0} de {1} colaboradores' },
    'admin.stateFilterLabel': { pt: 'Estado', en: 'State', es: 'Estado' },
    'admin.stateFilterTitle': { pt: 'Filtrar pela última região usada pelo colaborador', en: 'Filter by the collaborator\'s last used region', es: 'Filtrar por la última región usada por el colaborador' },
    'admin.stateFilterAll': { pt: 'Todos', en: 'All', es: 'Todos' },
    'admin.stateFilterBrazil': { pt: 'Brasil inteiro (BR)', en: 'Whole Brazil (BR)', es: 'Brasil entero (BR)' },
    'admin.stateFilterNone': { pt: 'Sem registro', en: 'Not recorded', es: 'Sin registro' },
    'admin.batchVerify': { pt: 'Verificar', en: 'Verify', es: 'Verificar' },
    'admin.batchDeactivate': { pt: 'Desativar', en: 'Deactivate', es: 'Desactivar' },
    'admin.batchReactivate': { pt: 'Reativar', en: 'Reactivate', es: 'Reactivar' },
    'admin.batchDelete': { pt: 'Excluir permanentemente', en: 'Permanently delete', es: 'Eliminar permanentemente' },
    'admin.batchConfirmVerify': { pt: 'Verificar {0} usuário(s)? ({1} já verificado(s) serão ignorados)', en: 'Verify {0} user(s)? ({1} already verified will be skipped)', es: '¿Verificar {0} usuario(s)? ({1} ya verificado(s) serán ignorados)' },
    'admin.batchConfirmDeactivate': { pt: 'Desativar {0} usuário(s)?', en: 'Deactivate {0} user(s)?', es: '¿Desactivar {0} usuario(s)?' },
    'admin.batchConfirmReactivate': { pt: 'Reativar {0} usuário(s)?', en: 'Reactivate {0} user(s)?', es: '¿Reactivar {0} usuario(s)?' },
    'admin.batchConfirmDeletePhrase': { pt: 'excluir selecionados', en: 'delete selected', es: 'eliminar seleccionados' },
    'admin.batchConfirmDeleteWarning': { pt: 'Excluir permanentemente {0} usuário(s)? Esta ação NÃO pode ser desfeita. Seus polígonos serão mantidos.', en: 'Permanently delete {0} user(s)? This action CANNOT be undone. Their polygons will be preserved.', es: 'Eliminar permanentemente {0} usuario(s)? Esta acción NO se puede deshacer. Sus polígonos se conservarán.' },
    'admin.batchVerifyDone': { pt: '{0} usuário(s) verificado(s) ({1} ignorado(s))', en: '{0} user(s) verified ({1} skipped)', es: '{0} usuario(s) verificado(s) ({1} ignorado(s))' },
    'admin.batchDeactivateDone': { pt: '{0} usuário(s) desativado(s)', en: '{0} user(s) deactivated', es: '{0} usuario(s) desactivado(s)' },
    'admin.batchReactivateDone': { pt: '{0} usuário(s) reativado(s)', en: '{0} user(s) reactivated', es: '{0} usuario(s) reactivado(s)' },
    'admin.batchDeleteDone': { pt: '{0} usuário(s) excluído(s) permanentemente', en: '{0} user(s) permanently deleted', es: '{0} usuario(s) eliminado(s) permanentemente' },
    'admin.batchDeleteMax': { pt: 'Máximo de {0} usuários por vez para exclusão permanente. Você selecionou {1}.', en: 'Maximum {0} users at a time for permanent deletion. You selected {1}.', es: 'Máximo de {0} usuarios por vez para eliminación permanente. Seleccionó {1}.' },
    'admin.batchDeactivateMax': { pt: 'Máximo de {0} usuários por vez para desativação. Você selecionou {1}.', en: 'Maximum {0} users at a time for deactivation. You selected {1}.', es: 'Máximo de {0} usuarios por vez para desactivación. Seleccionó {1}.' },
    'admin.batchSendMessage': { pt: 'Enviar mensagem', en: 'Send message', es: 'Enviar mensaje' },
    'admin.batchConfirmSendMessage': { pt: 'Enviar mensagem para {0} usuário(s) selecionado(s)?', en: 'Send message to {0} selected user(s)?', es: '¿Enviar mensaje a {0} usuario(s) seleccionado(s)?' },
    'admin.inactive': { pt: 'Inativo', en: 'Inactive', es: 'Inactivo' },
    'admin.deleteUser': { pt: 'Excluir', en: 'Delete', es: 'Eliminar' },
    'admin.confirmDelete': { pt: 'Tem certeza que deseja excluir o usuário "{0}"? Os polígonos serão transferidos para o usuário "deleted".', en: 'Are you sure you want to delete user "{0}"? Polygons will be transferred to the "deleted" user.', es: '¿Está seguro de que desea eliminar al usuario "{0}"? Los polígonos serán transferidos al usuario "deleted".' },
    'admin.newPassword': { pt: 'Nova senha para "{0}":', en: 'New password for "{0}":', es: 'Nueva contraseña para "{0}":' },
    'admin.changePasswordTitle': { pt: 'Alterar senha de {0}', en: 'Change password for {0}', es: 'Cambiar contraseña de {0}' },
    'admin.changePasswordBtn': { pt: 'Alterar senha', en: 'Change password', es: 'Cambiar contraseña' },
    'admin.passwordChanged': { pt: 'Senha alterada com sucesso', en: 'Password changed successfully', es: 'Contraseña cambiada exitosamente' },
    'admin.userDeleted': { pt: 'Usuário excluído', en: 'User deleted', es: 'Usuario eliminado' },
    'admin.editProfile': { pt: 'Perfil', en: 'Profile', es: 'Perfil' },
    'admin.editFullName': { pt: 'Nome completo para "{0}":', en: 'Full name for "{0}":', es: 'Nombre completo para "{0}":' },
    'admin.editDescription': { pt: 'Descrição para "{0}":', en: 'Description for "{0}":', es: 'Descripción para "{0}":' },
    'admin.profileUpdated': { pt: 'Perfil atualizado', en: 'Profile updated', es: 'Perfil actualizado' },
    'admin.editProfileTitle': { pt: 'Editar perfil de {0}', en: 'Edit profile of {0}', es: 'Editar perfil de {0}' },
    'admin.masks': { pt: 'Polígonos', en: 'Polygons', es: 'Polígonos' },
    'admin.area': { pt: 'Área mapeada', en: 'Mapped area', es: 'Área mapeada' },
    'admin.logins': { pt: 'Logins', en: 'Logins', es: 'Logins' },
    'admin.timeOnline': { pt: 'Tempo Online', en: 'Time Online', es: 'Tiempo Online' },
    'admin.totalUsers': { pt: 'Usuários', en: 'Users', es: 'Usuarios' },
    'admin.members': { pt: 'membros', en: 'members', es: 'miembros' },
    'admin.collaborators': { pt: 'colaboradores', en: 'collaborators', es: 'colaboradores' },
    'admin.viewAsAdmin': { pt: 'Ver como Admin', en: 'View as Admin', es: 'Ver como Admin' },
    'admin.totalMasks': { pt: 'Total de polígonos', en: 'Total polygons', es: 'Total de polígonos' },
    'admin.totalArea': { pt: 'Área total mapeada', en: 'Total mapped area', es: 'Área total mapeada' },
    'admin.exportCsv': { pt: 'Exportar Usuários', en: 'Export Users', es: 'Exportar Usuarios' },
    'admin.exportLogs': { pt: 'Logs (48h)', en: 'Logs (48h)', es: 'Logs (48h)' },
    'admin.copyRecentLogs': { pt: 'Copiar log (5 min)', en: 'Copy log (5 min)', es: 'Copiar log (5 min)' },
    'admin.logsCopied': { pt: 'Log copiado!', en: 'Log copied!', es: 'Log copiado!' },
    'admin.noRecentLogs': { pt: 'Nenhum log nos últimos 5 minutos', en: 'No logs in the last 5 minutes', es: 'Sin logs en los últimos 5 minutos' },
    'admin.backupDb': { pt: 'Backup DB', en: 'Backup DB', es: 'Backup DB' },
    'admin.backupDone': { pt: 'Backup baixado com sucesso', en: 'Backup downloaded successfully', es: 'Backup descargado exitosamente' },
    'admin.importPoints': { pt: 'Importar Pontos', en: 'Import Points', es: 'Importar Puntos' },
    'admin.importPolygons': { pt: 'Reimportar Polígonos (QGIS)', en: 'Reimport Polygons (QGIS)', es: 'Reimportar Polígonos (QGIS)' },
    'admin.importFileTooLarge': { pt: 'Arquivo muito grande (máx 20MB)', en: 'File too large (max 20MB)', es: 'Archivo muy grande (máx 20MB)' },
    'admin.importPolygonsFileTooLarge': { pt: 'Arquivo muito grande (máx 50MB)', en: 'File too large (max 50MB)', es: 'Archivo muy grande (máx 50MB)' },
    'admin.importInvalidJson': { pt: 'Arquivo não é um JSON válido', en: 'File is not valid JSON', es: 'El archivo no es un JSON válido' },
    'admin.importNotFeatureCollection': { pt: 'GeoJSON deve ser um FeatureCollection', en: 'GeoJSON must be a FeatureCollection', es: 'GeoJSON debe ser un FeatureCollection' },
    'admin.importEmpty': { pt: 'GeoJSON não contém features', en: 'GeoJSON contains no features', es: 'GeoJSON no contiene features' },
    'admin.importConfirm': { pt: 'Importar {0} pontos como crowdmapping (válidos)?', en: 'Import {0} points as crowdmapping (valid)?', es: '¿Importar {0} puntos como crowdmapping (válidos)?' },
    'admin.importPolygonsConfirm': {
      pt: 'Comparar {0} polígonos com a plataforma?\n\nSó serão atualizados os IDs cuja área recalculada (6 casas decimais) for diferente. Nenhum polígono novo será criado.',
      en: 'Compare {0} polygons with the platform?\n\nOnly IDs whose recalculated area differs at 6 decimal places will be updated. No new polygons are created.',
      es: '¿Comparar {0} polígonos con la plataforma?\n\nSolo se actualizarán los IDs cuya área recalculada (6 decimales) sea distinta. No se crean polígonos nuevos.'
    },
    'admin.importUploading': { pt: 'Enviando pontos...', en: 'Uploading points...', es: 'Subiendo puntos...' },
    'admin.importPolygonsUploading': { pt: 'Comparando e atualizando polígonos...', en: 'Comparing and updating polygons...', es: 'Comparando y actualizando polígonos...' },
    'admin.importSuccess': { pt: '{0} pontos importados com sucesso!', en: '{0} points imported successfully!', es: '¡{0} puntos importados con éxito!' },
    'admin.importPolygonsSuccess': {
      pt: '{0} polígono(s) atualizado(s); {1} sem mudança de área; {2} não encontrado(s).',
      en: '{0} polygon(s) updated; {1} unchanged by area; {2} not found.',
      es: '{0} polígono(s) actualizado(s); {1} sin cambio de área; {2} no encontrado(s).'
    },
    'admin.importPolygonsErrors': { pt: '{0} com erro de validação/formato', en: '{0} with validation/format error', es: '{0} con error de validación/formato' },
    'admin.importSkipped': { pt: 'ignorados', en: 'skipped', es: 'ignorados' },
    'admin.importDuplicates': { pt: '{0} ponto(s) ignorado(s): já existem no banco', en: '{0} point(s) skipped: already exist in database', es: '{0} punto(s) ignorado(s): ya existen en la base' },
    'admin.importSkippedMsg': { pt: '{0} ponto(s) com erro de formato', en: '{0} point(s) with format error', es: '{0} punto(s) con error de formato' },
    'admin.importAllDuplicates': { pt: 'Todos os pontos já existiam no banco', en: 'All points already exist in database', es: 'Todos los puntos ya existen en la base' },
    'admin.createUser': { pt: 'Criar Usuário', en: 'Create User', es: 'Crear Usuario' },
    'admin.createUserTitle': { pt: 'Criar Usuário', en: 'Create User', es: 'Crear Usuario' },
    'admin.createUserSubmit': { pt: 'Criar', en: 'Create', es: 'Crear' },
    'admin.createUserCancel': { pt: 'Cancelar', en: 'Cancel', es: 'Cancelar' },
    'admin.createFullNamePlaceholder': { pt: 'Nome completo', en: 'Full name', es: 'Nombre completo' },
    'admin.createUserAllFields': { pt: 'Preencha todos os campos', en: 'Fill in all fields', es: 'Complete todos los campos' },
    'admin.createUserSuccess': { pt: 'Usuário "{0}" criado com sucesso', en: 'User "{0}" created successfully', es: 'Usuario "{0}" creado exitosamente' },
    
    'admin.verified': { pt: 'Verificado', en: 'Verified', es: 'Verificado' },
    'admin.authMethodGoogle': { pt: 'Google', en: 'Google', es: 'Google' },
    'admin.authMethodEmail': { pt: 'E-mail / senha', en: 'Email / password', es: 'Correo / contraseña' },
    'admin.authMethodGoogleTitle': { pt: 'Conta vinculada ao Google (pode entrar com Google)', en: 'Account linked to Google (can sign in with Google)', es: 'Cuenta vinculada a Google (puede iniciar sesión con Google)' },
    'admin.authMethodEmailTitle': { pt: 'Apenas e-mail e senha (sem Google vinculado)', en: 'Email and password only (no Google linked)', es: 'Solo correo y contraseña (sin Google vinculado)' },
    'admin.notVerified': { pt: 'Não verificado', en: 'Not verified', es: 'No verificado' },
    'admin.verifyUser': { pt: 'Verificar', en: 'Verify', es: 'Verificar' },
    'admin.verifySuccess': { pt: 'Usuário verificado com sucesso', en: 'User verified successfully', es: 'Usuario verificado exitosamente' },

    'admin.renameUser': { pt: 'Renomear', en: 'Rename', es: 'Renombrar' },
    'admin.changeRoleTitle': { pt: 'Alterar função', en: 'Change role', es: 'Cambiar rol' },
    'admin.changeRoleConfirm': { pt: 'Alterar a função de {0} para {1}?', en: 'Change role of {0} to {1}?', es: '¿Cambiar el rol de {0} a {1}?' },
    'admin.roleUpdated': { pt: 'Função atualizada', en: 'Role updated', es: 'Rol actualizado' },
    'admin.renamePrompt': { pt: 'Novo nome de usuário para "{0}":', en: 'New username for "{0}":', es: 'Nuevo nombre de usuario para "{0}":' },
    'admin.renameSuccess': { pt: 'Usuário "{0}" renomeado para "{1}"', en: 'User "{0}" renamed to "{1}"', es: 'Usuario "{0}" renombrado a "{1}"' },
    'admin.createdAt': { pt: 'Criado em', en: 'Created', es: 'Creado' },
    'admin.lastAccess': { pt: 'Último acesso', en: 'Last access', es: 'Último acceso' },
    'admin.locationState': { pt: 'Localização', en: 'Location', es: 'Ubicación' },
    'admin.editedState': { pt: 'Último estado editado', en: 'Last edited state', es: 'Último estado editado' },
    'admin.activeNow': { pt: 'Ativo agora', en: 'Active now', es: 'Activo ahora' },
    'admin.minutesAgo': { pt: 'há {0} minutos', en: '{0} min ago', es: 'hace {0} min' },
    'admin.hoursAgo': { pt: 'há {0} horas', en: '{0}h ago', es: 'hace {0}h' },
    'admin.daysAgo': { pt: 'há {0} dias', en: '{0}d ago', es: 'hace {0}d' },
    'admin.never': { pt: 'Nunca', en: 'Never', es: 'Nunca' },
    'admin.sectionEquipe': { pt: 'Equipe', en: 'Team', es: 'Equipo' },
    'admin.sectionColaboradores': { pt: 'Colaboradores', en: 'Contributors', es: 'Colaboradores' },
    'admin.colabUnverifiedCount': { pt: '{0} não verificados', en: '{0} unverified', es: '{0} sin verificar' },
    'admin.sectionLogs': { pt: 'Exportar & Logs', en: 'Export & Logs', es: 'Exportar & Logs' },
    'admin.sectionData': { pt: 'Usuários & Dados', en: 'Users & Data', es: 'Usuarios & Datos' },
    'admin.sectionMaintenance': { pt: 'Manutenção', en: 'Maintenance', es: 'Mantenimiento' },
    'admin.dedupBtn': { pt: 'Remover Duplicados', en: 'Remove Duplicates', es: 'Eliminar Duplicados' },
    'admin.dedupScanning': { pt: 'Buscando duplicados...', en: 'Scanning for duplicates...', es: 'Buscando duplicados...' },
    'admin.dedupNone': { pt: 'Nenhum ponto duplicado encontrado!', en: 'No duplicate points found!', es: '¡No se encontraron puntos duplicados!' },
    'admin.dedupConfirm': { pt: 'Foram encontrados {0} pontos duplicados (mesma posição até 5 casas decimais). Deseja removê-los? O primeiro ponto de cada posição será mantido.', en: '{0} duplicate points found (same position to 5 decimal places). Remove them? The first point at each position will be kept.', es: 'Se encontraron {0} puntos duplicados (misma posición hasta 5 decimales). ¿Eliminarlos? Se mantendrá el primer punto de cada posición.' },
    'admin.dedupSuccess': { pt: '{0} pontos duplicados removidos com sucesso!', en: '{0} duplicate points removed successfully!', es: '¡{0} puntos duplicados eliminados con éxito!' },
    'admin.dedupFail': { pt: 'Erro ao remover duplicados', en: 'Failed to remove duplicates', es: 'Error al eliminar duplicados' },
    'admin.dedupUndo': { pt: 'Desfazer', en: 'Undo', es: 'Deshacer' },
    'admin.dedupUndoSuccess': { pt: '{0} pontos restaurados com sucesso!', en: '{0} points restored successfully!', es: '¡{0} puntos restaurados con éxito!' },
    'admin.dedupUndoFail': { pt: 'Erro ao desfazer', en: 'Failed to undo', es: 'Error al deshacer' },
    'admin.dedupUndoNone': { pt: 'Nenhuma deduplicação para desfazer', en: 'No deduplication to undo', es: 'No hay deduplicación para deshacer' },
    'admin.dedupModalTitle': { pt: 'Remover Pontos Duplicados', en: 'Remove Duplicate Points', es: 'Eliminar Puntos Duplicados' },
    'admin.dedupModalConfirm': { pt: 'Confirmar Remoção', en: 'Confirm Removal', es: 'Confirmar Eliminación' },
    'admin.dedupModalCancel': { pt: 'Cancelar', en: 'Cancel', es: 'Cancelar' },
    'admin.dedupRemoving': { pt: 'Removendo duplicados...', en: 'Removing duplicates...', es: 'Eliminando duplicados...' },

    'admin.coveredBtn': { pt: 'Limpar Pontos sobre Polígonos', en: 'Clean Points over Polygons', es: 'Limpiar Puntos sobre Polígonos' },
    'admin.coveredScanning': { pt: 'Buscando pontos cobertos...', en: 'Scanning for covered points...', es: 'Buscando puntos cubiertos...' },
    'admin.coveredNone': { pt: 'Nenhum ponto de colaborador sobre polígono encontrado!', en: 'No collaborator points over polygons found!', es: '¡No se encontraron puntos de colaboradores sobre polígonos!' },
    'admin.coveredConfirm': { pt: '{0} pontos de colaboradores estão dentro de polígonos existentes (de {1} pontos verificados). Esses pontos são redundantes pois a área já está mapeada. Deseja removê-los?', en: '{0} collaborator points are inside existing polygons (of {1} checked). These points are redundant. Remove them?', es: '{0} puntos de colaboradores están dentro de polígonos existentes (de {1} verificados). Estos puntos son redundantes. ¿Eliminarlos?' },
    'admin.coveredSuccess': { pt: '{0} pontos redundantes removidos com sucesso!', en: '{0} redundant points removed successfully!', es: '¡{0} puntos redundantes eliminados con éxito!' },
    'admin.coveredFail': { pt: 'Erro ao remover pontos', en: 'Failed to remove points', es: 'Error al eliminar puntos' },
    'admin.coveredUndoSuccess': { pt: '{0} pontos restaurados com sucesso!', en: '{0} points restored successfully!', es: '¡{0} puntos restaurados con éxito!' },
    'admin.coveredRemoving': { pt: 'Removendo pontos...', en: 'Removing points...', es: 'Eliminando puntos...' },

    // ── Welcome modal ──
    'welcome.title': { pt: 'Novidades!', en: "What's new!", es: '¡Novedades!' },
    'welcome.videoAdded': {
      pt: 'Foi adicionado um vídeo na seção "Como Mapear" explicando o procedimento de mapeamento.',
      en: 'A video has been added to the "How to Map" section explaining the mapping procedure.',
      es: 'Se agregó un video en la sección "Cómo Mapear" que explica el procedimiento de mapeo.'
    },
    'welcome.objective': {
      pt: 'O objetivo é que sejam desenhados polígonos ao redor dos aglomerados de leucena (áreas onde há duas ou mais leucenas juntas) sobre as imagens de satélite. O vídeo explica como fazer isso passo a passo!',
      en: 'The goal is to draw polygons around leucaena clusters (areas where two or more leucaena trees grow together) over satellite imagery. The video explains how to do it step by step!',
      es: 'El objetivo es dibujar polígonos alrededor de los aglomerados de leucena (áreas donde hay dos o más leucenas juntas) sobre las imágenes de satélite. ¡El video explica cómo hacerlo paso a paso!'
    },
    'welcome.dontShowAgain': { pt: 'Não mostrar novamente', en: "Don't show again", es: 'No mostrar de nuevo' },
    'welcome.goToVideo': { pt: 'Ver vídeo', en: 'Watch video', es: 'Ver video' },

    // ── Tour steps ──
    'tour.startTour': { pt: 'Fazer o tour da plataforma', en: 'Take the platform tour', es: 'Hacer el tour de la plataforma' },
    'tour.skip': { pt: 'Pular', en: 'Skip', es: 'Saltar' },
    'tour.next': { pt: 'Próximo', en: 'Next', es: 'Siguiente' },
    'tour.finish': { pt: 'Entendi!', en: 'Got it!', es: '¡Entendido!' },
    'tour.stepRegion': {
      pt: 'Troque de região aqui: clique para escolher um estado ou voltar à visão geral do Brasil.',
      en: 'Switch regions here: click to choose a state or return to the Brazil overview.',
      es: 'Cambie de región aquí: haga clic para elegir un estado o volver a la vista general de Brasil.'
    },
    'tour.step1': {
      pt: 'Comece por aqui: documentação, tutoriais em vídeo e informações sobre o projeto.',
      en: 'Start here: documentation, video tutorials, and project information.',
      es: 'Empiece aquí: documentación, tutoriales en video e información del proyecto.'
    },
    'tour.step2': {
      pt: 'Seu perfil: após login, clique aqui para ver e editar suas informações.',
      en: 'Your profile: after login, click here to view and edit your info.',
      es: 'Su perfil: después de iniciar sesión, haga clic aquí para ver y editar su información.'
    },
    'tour.step3': {
      pt: 'Abra o painel lateral para ver filtros e informações da célula. O botão de usuários no canto superior direito do mapa abre a lista de colaboradores online.',
      en: 'Open the side panel for filters and cell info. The users button at the top-right of the map opens the list of online collaborators.',
      es: 'Abra el panel lateral para filtros e información de la celda. El botón de usuarios arriba a la derecha del mapa abre la lista de colaboradores en línea.'
    },
    'tour.step4': {
      pt: 'Barra de ferramentas: legenda, Satélite/Mapa, Rótulos, idioma e exportação ficam todos juntos aqui à esquerda.',
      en: 'Toolbar: legend, Satellite/Map, Labels, language and export are all grouped here on the left.',
      es: 'Barra de herramientas: leyenda, Satélite/Mapa, Etiquetas, idioma y exportación están agrupados aquí a la izquierda.'
    },
    'tour.stepLegend': {
      pt: 'Legenda: clique para mostrar/ocultar a legenda das cores das células do mapa.',
      en: 'Legend: click to show/hide the legend explaining the map cell colours.',
      es: 'Leyenda: haga clic para mostrar/ocultar la leyenda con los colores de las celdas del mapa.'
    },
    'tour.stepEditPanel': {
      pt: 'Painel flutuante de edição: aparece ao bloquear uma célula, com Desenhar, Editar, Excluir, Buraco, Add/Remover Pontos, Street View e Desbloquear.',
      en: 'Floating edit panel: appears once you lock a cell, with Draw, Edit, Delete, Hole, Add/Remove Points, Street View and Unlock.',
      es: 'Panel flotante de edición: aparece al bloquear una celda, con Dibujar, Editar, Eliminar, Agujero, Agregar/Quitar Puntos, Street View y Desbloquear.'
    },
    'tour.stepStreetView': {
      pt: 'Street View (Shift+S): ajuda a confirmar a espécie. Você pode redimensionar o painel arrastando a borda e um pontinho no mapa mostra para onde você está olhando.',
      en: 'Street View (Shift+S): helps confirm the species. You can resize the pane by dragging its edge, and a dot on the map shows your viewing direction.',
      es: 'Street View (Shift+S): ayuda a confirmar la especie. Puede redimensionar el panel arrastrando el borde y un punto en el mapa muestra hacia dónde está mirando.'
    },
    'tour.stepCoords': {
      pt: 'Coordenadas: aparecem aqui conforme você move o mouse. Mantenha o botão direito pressionado por 2 segundos em qualquer ponto do mapa para copiar lat,long para a área de transferência.',
      en: 'Coordinates: shown here as you move the mouse. Hold the right mouse button for 2 seconds anywhere on the map to copy lat,long to the clipboard.',
      es: 'Coordenadas: se muestran aquí mientras mueve el mouse. Mantenga el botón derecho presionado 2 segundos en cualquier punto del mapa para copiar lat,long al portapapeles.'
    },
    'tour.step5': {
      pt: 'Minha localização: centralize o mapa na sua posição para se orientar (celular e computador).',
      en: 'My location: center the map on your position to get oriented (mobile and desktop).',
      es: 'Mi ubicación: centre el mapa en su posición para orientarse (móvil y escritorio).'
    },
    'tour.step6': {
      pt: 'Este é o mapa: clique nas células e explore para começar a mapear. A busca por ID é flexível (ex: "kx330" encontra "KX-330-1").',
      en: 'This is the map: click grid cells and explore to start mapping. The cell ID search is flexible (e.g. "kx330" finds "KX-330-1").',
      es: 'Este es el mapa: haga clic en las celdas y explore para empezar a mapear. La búsqueda por ID es flexible (ej: "kx330" encuentra "KX-330-1").'
    },

    // ── Debug (map / stats modal) ──
    'debug.siteViews': { pt: 'Visualizações do site', en: 'Site views', es: 'Visitas al sitio' },
    'debug.mapNotReady': { pt: 'Mapa ainda não carregado', en: 'Map not loaded yet', es: 'Mapa aún no cargado' },

    // ── Password Reset ──
    'reset.title': { pt: 'Recuperar Senha', en: 'Reset Password', es: 'Recuperar Contraseña' },
    'reset.subtitle': { pt: 'Informe seu e-mail cadastrado. Enviaremos um link para redefinir sua senha.', en: 'Enter your registered e-mail. We will send you a link to reset your password.', es: 'Ingrese su correo electrónico registrado. Le enviaremos un enlace para restablecer su contraseña.' },
    'reset.emailPlaceholder': { pt: 'Seu e-mail', en: 'Your e-mail', es: 'Su correo electrónico' },
    'reset.submit': { pt: 'Enviar link', en: 'Send link', es: 'Enviar enlace' },
    'reset.emailSent': { pt: 'Se o e-mail estiver cadastrado, você receberá um link de recuperação.', en: 'If the e-mail is registered, you will receive a recovery link.', es: 'Si el correo está registrado, recibirá un enlace de recuperación.' },
    'reset.googleOnly': { pt: 'Esta conta usa login Google. Use o botão "Entrar com Google".', en: 'This account uses Google login. Use the "Sign in with Google" button.', es: 'Esta cuenta usa inicio de sesión con Google. Use el botón "Iniciar sesión con Google".' },
    'reset.contactHint': { pt: 'Em caso de qualquer problema, entre em contato: <a href="mailto:ms.barros@usp.br">ms.barros@usp.br</a>', en: 'If you have any issues, contact: <a href="mailto:ms.barros@usp.br">ms.barros@usp.br</a>', es: 'Si tiene algún problema, contacte: <a href="mailto:ms.barros@usp.br">ms.barros@usp.br</a>' },
    'reset.backToLogin': { pt: 'Voltar ao login', en: 'Back to login', es: 'Volver al login' },
    'auth.contactHint': { pt: 'Em caso de qualquer problema, entre em contato: <a href="mailto:ms.barros@usp.br">ms.barros@usp.br</a>', en: 'If you have any issues, contact: <a href="mailto:ms.barros@usp.br">ms.barros@usp.br</a>', es: 'Si tiene algún problema, contacte: <a href="mailto:ms.barros@usp.br">ms.barros@usp.br</a>' },

    // ── Profile (Quem Somos) ──
    'profile.title': { pt: 'Meu perfil', en: 'My profile', es: 'Mi perfil' },
    'profile.clickHintTooltip': { pt: 'Clique aqui para abrir seu perfil', en: 'Click here to open your profile', es: 'Haga clic aquí para abrir su perfil' },
    'profile.subtitleMember': { pt: 'Estas informações aparecem na seção "Quem Somos" do site.', en: 'This information appears in the "About Us" section of the site.', es: 'Esta información aparece en la sección "Quiénes Somos" del sitio.' },
    'profile.subtitleContributor': { pt: 'Crie 1+ polígono de leucena para aparecer no nosso site como colaborador(a) da leucaena.earth!', en: 'Create 1+ leucaena polygon to be featured on our site as a leucaena.earth collaborator!', es: '¡Cree 1+ polígono de leucena para aparecer en nuestro sitio como colaborador(a) de leucaena.earth!' },
    'profile.fullName': { pt: 'Nome completo', en: 'Full name', es: 'Nombre completo' },
    'profile.username': { pt: 'Usuário', en: 'Username', es: 'Usuario' },
    'profile.description': { pt: 'Descrição', en: 'Description', es: 'Descripción' },
    'profile.photo': { pt: 'Foto', en: 'Photo', es: 'Foto' },
    'profile.save': { pt: 'Salvar perfil', en: 'Save profile', es: 'Guardar perfil' },
    'profile.saved': { pt: 'Perfil atualizado', en: 'Profile updated', es: 'Perfil actualizado' },
    'profile.photoTooBig': { pt: 'Erro ao processar a foto. Tente outra imagem.', en: 'Error processing photo. Try another image.', es: 'Error al procesar la foto. Intente con otra imagen.' },
    'profile.changePassword': { pt: 'Alterar senha', en: 'Change password', es: 'Cambiar contraseña' },
    'profile.newPasswordPlaceholder': { pt: 'Nova senha (mínimo 3 caracteres)', en: 'New password (min. 3 characters)', es: 'Nueva contraseña (mín. 3 caracteres)' },
    'profile.changePasswordBtn': { pt: 'Alterar', en: 'Change', es: 'Cambiar' },
    'profile.pwTooShort': { pt: 'A senha deve ter pelo menos 3 caracteres', en: 'Password must have at least 3 characters', es: 'La contraseña debe tener al menos 3 caracteres' },
    'profile.pwChanged': { pt: 'Senha alterada com sucesso', en: 'Password changed successfully', es: 'Contraseña cambiada exitosamente' },
    'profile.email': { pt: 'E-mail', en: 'Email', es: 'Correo electrónico' },

    'referral.label': { pt: 'Como conheceu a Leucaena.Earth? (opcional)', en: 'How did you find Leucaena.Earth? (optional)', es: '¿Cómo conoció Leucaena.Earth? (opcional)' },
    'referral.selectOption': { pt: '-- Selecionar --', en: '-- Select --', es: '-- Seleccionar --' },
    'referral.university': { pt: 'Universidade', en: 'University', es: 'Universidad' },
    'referral.instagram': { pt: 'Instagram', en: 'Instagram', es: 'Instagram' },
    'referral.linkedin': { pt: 'LinkedIn', en: 'LinkedIn', es: 'LinkedIn' },
    'referral.news': { pt: 'Reportagem / Notícia', en: 'News / Article', es: 'Reportaje / Noticia' },
    'referral.youtube': { pt: 'YouTube', en: 'YouTube', es: 'YouTube' },
    'referral.twitter': { pt: 'X (Twitter)', en: 'X (Twitter)', es: 'X (Twitter)' },
    'referral.facebook': { pt: 'Facebook', en: 'Facebook', es: 'Facebook' },
    'referral.friend': { pt: 'Indicação de amigo / colega', en: 'Friend / colleague referral', es: 'Recomendación de amigo / colega' },
    'referral.googleSearch': { pt: 'Busca no Google', en: 'Google Search', es: 'Búsqueda en Google' },
    'referral.event': { pt: 'Evento / Congresso', en: 'Event / Conference', es: 'Evento / Congreso' },
    'referral.other': { pt: 'Outro', en: 'Other', es: 'Otro' },
    'referral.detailPlaceholder': { pt: 'Especifique (ex.: nome da universidade, perfil, etc.)', en: 'Specify (e.g., university name, profile, etc.)', es: 'Especifique (ej.: nombre de la universidad, perfil, etc.)' },
    'referral.phUniversity': { pt: 'Nome da universidade ou curso', en: 'University or course name', es: 'Nombre de la universidad o curso' },
    'referral.phInstagram': { pt: 'Perfil ou página do Instagram', en: 'Instagram profile or page', es: 'Perfil o página de Instagram' },
    'referral.phLinkedin': { pt: 'Perfil ou publicação no LinkedIn', en: 'LinkedIn profile or post', es: 'Perfil o publicación en LinkedIn' },
    'referral.phNews': { pt: 'Nome da reportagem ou veículo', en: 'Article or outlet name', es: 'Nombre del reportaje o medio' },
    'referral.phYoutube': { pt: 'Canal ou vídeo no YouTube', en: 'YouTube channel or video', es: 'Canal o video de YouTube' },
    'referral.phTwitter': { pt: 'Perfil ou publicação no X', en: 'X profile or post', es: 'Perfil o publicación en X' },
    'referral.phFacebook': { pt: 'Página ou grupo no Facebook', en: 'Facebook page or group', es: 'Página o grupo de Facebook' },
    'referral.phFriend': { pt: 'Nome do amigo ou colega (opcional)', en: 'Friend or colleague name (optional)', es: 'Nombre del amigo o colega (opcional)' },
    'referral.phGoogleSearch': { pt: 'Termo pesquisado (opcional)', en: 'Search term (optional)', es: 'Término buscado (opcional)' },
    'referral.phEvent': { pt: 'Nome do evento ou congresso', en: 'Event or conference name', es: 'Nombre del evento o congreso' },
    'referral.phOther': { pt: 'Como você nos encontrou?', en: 'How did you find us?', es: '¿Cómo nos encontró?' },
    'profile.emailPlaceholder': { pt: 'seu@email.com', en: 'your@email.com', es: 'su@correo.com' },
    'profile.fullNamePlaceholder': { pt: 'Seu nome completo', en: 'Your full name', es: 'Su nombre completo' },
    'profile.occupation': { pt: 'Ocupação', en: 'Occupation', es: 'Ocupación' },
    'profile.occupationPlaceholder': { pt: 'Ex.: Pesquisador, estudante…', en: 'E.g. Researcher, student…', es: 'Ej.: Investigador, estudiante…' },
    'profile.occupationTooLong': { pt: 'Ocupação deve ter no máximo 120 caracteres.', en: 'Occupation must be at most 120 characters.', es: 'La ocupación debe tener como máximo 120 caracteres.' },
    'about.equipe': { pt: 'Membros', en: 'Members', es: 'Miembros' },
    'about.idealizadores': { pt: 'Idealizadores', en: 'Project Leaders', es: 'Creadores' },
    'about.colaboradores': { pt: 'Colaboradores', en: 'Collaborators', es: 'Colaboradores' },

    // ── Edit badge ──
    'edit.badge': { pt: 'Editando Célula #{0}', en: 'Editing Cell #{0}', es: 'Editando Celda #{0}' },
    'edit.cellInfo': { pt: 'Célula #{0} - {1}', en: 'Cell #{0} - {1}', es: 'Celda #{0} - {1}' },

    // ── Toast messages (app.js) ──
    'toast.exitEditFirst': { pt: 'Saia do modo de edição primeiro. Clique em "Desbloquear".', en: 'Exit edit mode first. Click "Unlock".', es: 'Salga del modo de edición primero. Haga clic en "Desbloquear".' },
    'toast.noCellLocked': { pt: 'Nenhuma célula bloqueada por você', en: 'No cell locked by you', es: 'Ninguna celda bloqueada por usted' },
    'toast.cellUnlocked': { pt: 'Célula #{0} desbloqueada - {1}', en: 'Cell #{0} unlocked - {1}', es: 'Celda #{0} desbloqueada - {1}' },
    'toast.unlockFail': { pt: 'Falha ao desbloquear célula', en: 'Failed to unlock cell', es: 'Error al desbloquear celda' },
    'toast.cellLocked': { pt: 'Célula #{0} bloqueada para edição', en: 'Cell #{0} locked for editing', es: 'Celda #{0} bloqueada para edición' },
    'toast.lockFail': { pt: 'Falha ao bloquear célula', en: 'Failed to lock cell', es: 'Error al bloquear celda' },
    'toast.noNearbyPoint': { pt: 'Nenhum ponto próximo', en: 'No nearby point', es: 'Ningún punto cercano' },
    'toast.pointDeleted': { pt: 'Ponto #{0} excluído', en: 'Point #{0} deleted', es: 'Punto #{0} eliminado' },
    'toast.deleteFail': { pt: 'Falha ao excluir ponto', en: 'Failed to delete point', es: 'Error al eliminar punto' },
    'toast.cannotDeleteOther': { pt: 'Você só pode excluir pontos que você adicionou', en: 'You can only delete points you added', es: 'Solo puedes eliminar puntos que agregaste' },
    'toast.moveMouseFirst': { pt: 'Mova o mouse sobre o mapa primeiro', en: 'Move mouse over the map first', es: 'Mueva el mouse sobre el mapa primero' },
    'toast.pointAdded': { pt: 'Ponto #{0} adicionado', en: 'Point #{0} added', es: 'Punto #{0} agregado' },
    'toast.addFail': { pt: 'Falha ao adicionar ponto', en: 'Failed to add point', es: 'Error al agregar punto' },
    'toast.pointOutsideCell': { pt: 'Só é possível adicionar pontos dentro da célula que você bloqueou para mapear.', en: 'You can only add points inside the cell you locked for mapping.', es: 'Solo puedes añadir puntos dentro de la celda que bloqueaste para mapear.' },
    'toast.nothingToUndo': { pt: 'Nada para desfazer', en: 'Nothing to undo', es: 'Nada para deshacer' },
    'toast.lastPointRemoved': { pt: 'Último ponto removido (desfazer)', en: 'Last point removed (undo)', es: 'Último punto eliminado (deshacer)' },
    'toast.undoFail': { pt: 'Falha ao desfazer ponto', en: 'Failed to undo point', es: 'Error al deshacer punto' },
    'toast.pointRestored': { pt: 'Ponto #{0} restaurado', en: 'Point #{0} restored', es: 'Punto #{0} restaurado' },
    'toast.restoreFail': { pt: 'Falha ao restaurar ponto', en: 'Failed to restore point', es: 'Error al restaurar punto' },
    'toast.lockedBy': { pt: 'Bloqueado por {0}', en: 'Locked by {0}', es: 'Bloqueado por {0}' },
    'toast.noPointsToEdit': { pt: 'Sem pontos para editar', en: 'No points to edit', es: 'Sin puntos para editar' },
    'toast.editingWarning': { pt: 'Você está editando uma célula. Clique em "Desbloquear" para parar de editar.', en: 'You are editing a cell. Click "Unlock" to stop editing.', es: 'Está editando una celda. Haga clic en "Desbloquear" para dejar de editar.' },

    // ── Toast messages (map.js) ──
    'toast.gridLoadFail': { pt: 'Falha ao carregar grid', en: 'Failed to load grid', es: 'Error al cargar grilla' },
    'toast.pointsLoadFail': { pt: 'Falha ao carregar pontos', en: 'Failed to load points', es: 'Error al cargar puntos' },
    'toast.coordsCopied': { pt: 'Coordenadas copiadas: {0}', en: 'Coordinates copied: {0}', es: 'Coordenadas copiadas: {0}' },
    'toast.loginToToggle': { pt: 'Faça login para alterar a validade do ponto', en: 'Sign in to change point validity', es: 'Inicie sesión para cambiar la validez del punto' },
    'toast.validityFail': { pt: 'Falha ao atualizar validade do ponto', en: 'Failed to update point validity', es: 'Error al actualizar validez del punto' },
    'toast.validityRestricted': { pt: 'Apenas membros podem alterar a validade de pontos', en: 'Only members can change point validity', es: 'Solo los miembros pueden cambiar la validez de puntos' },
    'toast.markedInvalid': { pt: 'Ponto marcado como inválido', en: 'Point marked as invalid', es: 'Punto marcado como inválido' },
    'toast.markedValid': { pt: 'Ponto marcado como válido', en: 'Point marked as valid', es: 'Punto marcado como válido' },
    'toast.markedDoubt': { pt: 'Ponto marcado como incerto', en: 'Point marked as uncertain', es: 'Punto marcado como incierto' },
    'toast.panWarning': { pt: 'Você está se afastando da célula em edição. Clique em "Desbloquear" para parar de editar.', en: 'You are moving away from the editing cell. Click "Unlock" to stop editing.', es: 'Se está alejando de la celda en edición. Haga clic en "Desbloquear" para dejar de editar.' },
    'toast.zoomMinEdit': { pt: 'Zoom mínimo durante edição. Desbloqueie a célula para navegar livremente.', en: 'Minimum zoom while editing. Unlock the cell to navigate freely.', es: 'Zoom mínimo durante edición. Desbloquee la celda para navegar libremente.' },

    // ── Toast messages (drawing.js) ──
    'toast.polyLoadFail': { pt: 'Falha ao carregar polígonos', en: 'Failed to load polygons', es: 'Error al cargar polígonos' },
    'toast.selectCellFirst': { pt: 'Selecione e bloqueie uma célula primeiro', en: 'Select and lock a cell first', es: 'Seleccione y bloquee una celda primero' },
    'toast.min3Vertices': { pt: 'Polígono precisa de pelo menos 3 vértices', en: 'Polygon needs at least 3 vertices', es: 'El polígono necesita al menos 3 vértices' },
    'toast.polySaved': { pt: 'Polígono salvo', en: 'Polygon saved', es: 'Polígono guardado' },
    'toast.polySaveFail': { pt: 'Falha ao salvar polígono', en: 'Failed to save polygon', es: 'Error al guardar polígono' },
    'toast.polyBelongs': { pt: 'Este polígono pertence a {0}', en: 'This polygon belongs to {0}', es: 'Este polígono pertenece a {0}' },
    'toast.lockCellToEdit': { pt: 'Bloqueie a célula para editar seus polígonos', en: 'Lock the cell to edit its polygons', es: 'Bloquee la celda para editar sus polígonos' },
    'toast.polyEditSaveFail': { pt: 'Falha ao salvar alterações do polígono', en: 'Failed to save polygon changes', es: 'Error al guardar cambios del polígono' },
    'toast.editNoPolygons': { pt: 'Não há polígonos para editar nesta célula. Esta ferramenta serve para editar polígonos já desenhados.', en: 'No polygons to edit in this cell. This tool is for editing polygons already drawn.', es: 'No hay polígonos para editar en esta celda. Esta herramienta sirve para editar polígonos ya dibujados.' },
    'toast.deleteNoPolygons': { pt: 'Não há polígonos que você possa excluir nesta célula. Esta ferramenta remove polígonos já desenhados (os seus ou, se for equipe, os permitidos pela regra de edição).', en: 'There are no polygons you can delete in this cell. This tool removes polygons already drawn (yours, or others if your role allows).', es: 'No hay polígonos que puedas eliminar en esta celda. Esta herramienta elimina polígonos ya dibujados (los tuyos u otros si tu rol lo permite).' },
    'toast.polyBelongsAdmin': { pt: 'Este polígono pertence a {0}. Somente ele ou o administrador pode excluí-lo.', en: 'This polygon belongs to {0}. Only they or the admin can delete it.', es: 'Este polígono pertenece a {0}. Solo él o el administrador puede eliminarlo.' },
    'toast.contributorNoDelete': { pt: 'Colaboradores não podem deletar polígonos', en: 'Contributors cannot delete polygons', es: 'Colaboradores no pueden eliminar polígonos' },
    'export.masksDisclaimer': { pt: 'Os pontos de ocorrência e os polígonos de leucena ainda estão em fase de validação e não estão disponíveis para download no momento. Esses dados estarão abertos ao público a partir do segundo semestre de 2026, quando o processo de validação será concluído.', en: 'Occurrence points and leucaena polygons are still undergoing validation and are not available for download at this time. This data will be publicly available starting in the second semester of 2026, once the validation process is complete.', es: 'Los puntos de ocurrencia y los polígonos de leucena aún están en fase de validación y no están disponibles para descarga en este momento. Estos datos estarán abiertos al público a partir del segundo semestre de 2026, cuando se complete el proceso de validación.' },
    'toolSwitch.title': { pt: '⚠️ Polígono em andamento', en: '⚠️ Polygon in progress', es: '⚠️ Polígono en progreso' },
    'toolSwitch.message': { pt: 'Você tem um polígono sendo desenhado. O que deseja fazer?', en: 'You have a polygon being drawn. What would you like to do?', es: 'Tiene un polígono en proceso de dibujo. ¿Qué desea hacer?' },
    'toolSwitch.cancelDraw': { pt: 'Cancelar polígono e trocar ferramenta', en: 'Cancel polygon and switch tool', es: 'Cancelar polígono y cambiar herramienta' },
    'toolSwitch.finishDraw': { pt: 'Finalizar polígono e trocar ferramenta', en: 'Finish polygon and switch tool', es: 'Finalizar polígono y cambiar herramienta' },
    'toolSwitch.continue': { pt: 'Cancelar', en: 'Cancel', es: 'Cancelar' },
    'deleteWarn.title': { pt: '⚠️ Atenção', en: '⚠️ Warning', es: '⚠️ Atención' },
    'deleteWarn.message': { pt: 'Você está prestes a excluir polígonos. Clique em um polígono no mapa para removê-lo permanentemente.', en: 'You are about to delete polygons. Click a polygon on the map to permanently remove it.', es: 'Está a punto de eliminar polígonos. Haga clic en un polígono en el mapa para eliminarlo permanentemente.' },
    'deleteWarn.ok': { pt: 'Entendi, continuar', en: 'I understand, continue', es: 'Entendido, continuar' },
    'deleteWarn.cancel': { pt: 'Cancelar', en: 'Cancel', es: 'Cancelar' },
    'toast.holeSelectMask': { pt: 'Clique em um polígono para criar um buraco', en: 'Click a polygon to create a hole', es: 'Haga clic en un polígono para crear un agujero' },
    'toast.holeDrawNow': { pt: 'Clique para os vértices · clique direito ou Enter finaliza (mín. 3)', en: 'Click to add vertices · right-click or Enter to finish (min 3)', es: 'Clic para añadir vértices · clic derecho o Enter para finalizar (mín. 3)' },
    'toast.holeCreated': { pt: 'Buraco criado no polígono', en: 'Hole created in polygon', es: 'Agujero creado en el polígono' },
    'toast.holeOutsidePoly': { pt: 'O buraco deve estar dentro do polígono', en: 'Hole must be inside the polygon', es: 'El agujero debe estar dentro del polígono' },
    'toast.holeInsideHole': { pt: 'Não é possível criar um buraco dentro de outro buraco', en: 'Cannot create a hole inside another hole', es: 'No se puede crear un agujero dentro de otro agujero' },
    'toast.lockCellToDelete': { pt: 'Bloqueie a célula para excluir seus polígonos', en: 'Lock the cell to delete its polygons', es: 'Bloquee la celda para eliminar sus polígonos' },
    'toast.polyDeleted': { pt: 'Polígono excluído', en: 'Polygon deleted', es: 'Polígono eliminado' },
    'toast.polyDeleteFail': { pt: 'Falha ao excluir polígono', en: 'Failed to delete polygon', es: 'Error al eliminar polígono' },
    'toast.polyRestored': { pt: 'Polígono restaurado (Ctrl+Z)', en: 'Polygon restored (Ctrl+Z)', es: 'Polígono restaurado (Ctrl+Z)' },
    'toast.polyRestoreFail': { pt: 'Falha ao restaurar polígono', en: 'Failed to restore polygon', es: 'Error al restaurar polígono' },
    'toast.drawCancelled': { pt: 'Desenho cancelado', en: 'Drawing cancelled', es: 'Dibujo cancelado' },

    // ── Tool hint badges ──
    'badge.draw': { pt: 'V = vértice · Clique direito ou Enter = finalizar · Ctrl+Z = desfazer', en: 'V = vertex · Right-click or Enter = finish · Ctrl+Z = undo', es: 'V = vértice · Clic derecho o Enter = finalizar · Ctrl+Z = deshacer' },
    'badge.drawTouch': { pt: 'Toque no mapa para adicionar vértices · botão Concluir = finalizar', en: 'Tap on the map to add vertices · Finish button = complete', es: 'Toque en el mapa para añadir vértices · botón Finalizar = completar' },
    'badge.delete': { pt: 'Clique em um polígono para selecioná-lo', en: 'Click a polygon to select it', es: 'Haga clic en un polígono para seleccionarlo' },
    'badge.deleteTouch': { pt: 'Toque em um polígono para selecioná-lo', en: 'Tap a polygon to select it', es: 'Toque un polígono para seleccionarlo' },
    'badge.deleteConfirm': { pt: 'Aperte Delete para excluir · Esc para cancelar · Ctrl+Z = restaurar', en: 'Press Delete to remove · Esc to cancel · Ctrl+Z = restore', es: 'Presione Delete para eliminar · Esc para cancelar · Ctrl+Z = restaurar' },
    'badge.deleteConfirmTouch': { pt: 'Polígono selecionado', en: 'Polygon selected', es: 'Polígono seleccionado' },
    'badge.deleteBtn': { pt: 'Excluir', en: 'Delete', es: 'Eliminar' },
    'badge.cancelBtn': { pt: 'Cancelar', en: 'Cancel', es: 'Cancelar' },
    'badge.edit': { pt: 'Ctrl+Z = desfazer edição', en: 'Ctrl+Z = undo edit', es: 'Ctrl+Z = deshacer edición' },
    'badge.editTouch': { pt: 'Arraste os vértices para editar', en: 'Drag vertices to edit', es: 'Arrastre los vértices para editar' },
    'badge.pointSelected': { pt: 'Clique com o botão direito para mudar de status', en: 'Right-click to change status', es: 'Clic derecho para cambiar estado' },
    'badge.pointSelectedTouch': { pt: 'Toque longo para mudar de status', en: 'Long-press to change status', es: 'Toque prolongado para cambiar estado' },

    // ── Toast messages (streetview.js) ──
    'toast.svClickHint': { pt: 'Clique no mapa para abrir Street View. Linhas azuis mostram a cobertura disponível.', en: 'Click on the map to open Street View. Blue lines show available coverage.', es: 'Haga clic en el mapa para abrir Street View. Las líneas azules muestran la cobertura disponible.' },
    'toast.svNotAvailable': { pt: 'Street View não disponível neste local', en: 'Street View not available at this location', es: 'Street View no disponible en esta ubicación' },

    // ── Toast messages (collaboration.js) ──
    'toast.connected': { pt: 'Conectado ao servidor', en: 'Connected to server', es: 'Conectado al servidor' },
    'toast.reconnecting': { pt: 'Desconectado do servidor. Reconectando...', en: 'Disconnected from server. Reconnecting...', es: 'Desconectado del servidor. Reconectando...' },
    'toast.userStartedEditing': { pt: '{0} começou a editar Célula #{1}', en: '{0} started editing Cell #{1}', es: '{0} comenzó a editar Celda #{1}' },
    'toast.userFinishedEditing': { pt: '{0} terminou de editar Célula #{1}', en: '{0} finished editing Cell #{1}', es: '{0} terminó de editar Celda #{1}' },
    'toast.cellLockExpiredOwner': {
      pt: 'Célula #{0} foi liberada por inatividade ({1} min sem ações). Salve novamente para não perder seu trabalho.',
      en: 'Cell #{0} was released for inactivity ({1} min without actions). Save again to avoid losing your work.',
      es: 'Celda #{0} se liberó por inactividad ({1} min sin acciones). Guarda de nuevo para no perder tu trabajo.'
    },
    'toast.cellLockExpiredOther': {
      pt: '{0} ficou inativo e a Célula #{1} foi liberada automaticamente.',
      en: '{0} went inactive and Cell #{1} was released automatically.',
      es: '{0} quedó inactivo y la Celda #{1} se liberó automáticamente.'
    },
    'collab.noUsersOnline': { pt: 'Nenhum usuário online no momento', en: 'No users online at the moment', es: 'Ningún usuario en línea en este momento' },
    'collab.sendMessage': { pt: 'Enviar mensagem', en: 'Send message', es: 'Enviar mensaje' },
    'collab.idle': { pt: 'Ocioso', en: 'Idle', es: 'Inactivo' },
    'collab.cell': { pt: 'Célula #{0}', en: 'Cell #{0}', es: 'Celda #{0}' },
    'collab.cellRegion': { pt: '{0} (#{1})', en: '{0} (#{1})', es: '{0} (#{1})' },
    'collab.dblclickToZoom': { pt: 'Duplo clique para ir à célula', en: 'Double-click to go to cell', es: 'Doble clic para ir a la celda' },
    'collab.activity.drawing': { pt: 'Desenhando polígono', en: 'Drawing polygon', es: 'Dibujando polígono' },
    'collab.activity.deleting_poly': { pt: 'Excluindo polígono', en: 'Deleting polygon', es: 'Eliminando polígono' },
    'collab.activity.editing_poly': { pt: 'Editando polígono', en: 'Editing polygon', es: 'Editando polígono' },
    'collab.activity.drawing_hole': { pt: 'Desenhando buraco', en: 'Drawing hole', es: 'Dibujando agujero' },
    'collab.activity.adding_points': { pt: 'Adicionando pontos', en: 'Adding points', es: 'Agregando puntos' },
    'collab.activity.deleting_points': { pt: 'Removendo pontos', en: 'Removing points', es: 'Eliminando puntos' },

    // ── Toast messages (export.js) ──
    'toast.exportPreparing': { pt: 'Preparando exportação...', en: 'Preparing export...', es: 'Preparando exportación...' },
    'toast.exportDone': { pt: 'Exportação concluída', en: 'Export complete', es: 'Exportación completada' },
    'toast.exportFail': { pt: 'Falha na exportação', en: 'Export failed', es: 'Error en la exportación' },

    // ── Point markers ──
    'point.title': { pt: 'Ponto #{0}', en: 'Point #{0}', es: 'Punto #{0}' },
    'point.titleInvalid': { pt: 'Ponto #{0} (inválido)', en: 'Point #{0} (invalid)', es: 'Punto #{0} (inválido)' },
    'point.titleDoubt': { pt: 'Ponto #{0} (incerto)', en: 'Point #{0} (uncertain)', es: 'Punto #{0} (incierto)' },

    // ── Ranking ──
    'ranking.title': { pt: 'Ranking de Colaboradores', en: 'Collaborators Ranking', es: 'Ranking de Colaboradores' },
    'ranking.position': { pt: 'Você está em {0}º lugar de {1} colaboradores', en: 'You are in {0}th place out of {1} collaborators', es: 'Estás en {0}º lugar de {1} colaboradores' },
    'ranking.stats': { pt: '{0} polígonos · {1} ha mapeados', en: '{0} polygons · {1} ha mapped', es: '{0} polígonos · {1} ha mapeados' },
    'ranking.widgetPosition': { pt: 'Ranking: {0}º de {1}', en: 'Ranking: {0}th of {1}', es: 'Ranking: {0}º de {1}' },
    'ranking.widgetZero': { pt: 'Comece a mapear! Veja como', en: 'Start mapping! See how', es: '¡Empieza a mapear! Mira cómo' },
    'ranking.widgetPublic': { pt: 'Ranking colaboradores', en: 'Collaborator ranking', es: 'Ranking colaboradores' },
    'ranking.zeroMasksMsg': { pt: 'Você ainda não mapeou nenhuma área. Comece agora!', en: "You haven't mapped any area yet. Start now!", es: '¡Aún no has mapeado ningún área. Empieza ahora!' },
    'ranking.howToMap': { pt: 'Como mapear', en: 'How to map', es: 'Cómo mapear' },
    'ranking.chooseCell': { pt: 'Escolher célula', en: 'Choose cell', es: 'Elegir celda' },
    'ranking.maskCount': { pt: '{0} polígonos', en: '{0} polygons', es: '{0} polígonos' },
    'ranking.area': { pt: '{0} ha', en: '{0} ha', es: '{0} ha' },
    'ranking.medalTooltip': { pt: '{0}º lugar no mapeamento de polígonos de leucaena', en: '{0}th place in leucaena polygon mapping', es: '{0}º lugar en el mapeo de polígonos de leucaena' },
    'ranking.firstMaskTitle': { pt: 'Primeiro polígono!', en: 'First polygon!', es: '¡Primer polígono!' },
    'ranking.firstMaskMsg': { pt: 'Parabéns! Você acabou de criar seu primeiro polígono de leucena. Continue mapeando para subir no ranking!', en: 'Congratulations! You just created your first leucaena polygon. Keep mapping to climb the ranking!', es: '¡Felicidades! Acabas de crear tu primer polígono de leucena. ¡Sigue mapeando para subir en el ranking!' },
    'ranking.rankUpTitle': { pt: 'Subiu no ranking!', en: 'Rank up!', es: '¡Subiste en el ranking!' },
    'ranking.rankUpMsg': { pt: 'Você subiu para o {0}º lugar no ranking de colaboradores!', en: 'You moved up to {0}th place in the collaborators ranking!', es: '¡Subiste al {0}º lugar en el ranking de colaboradores!' },

    // ── Inbox ──
    'inbox.title': { pt: 'Mensagens', en: 'Messages', es: 'Mensajes' },
    'inbox.noMessages': { pt: 'Nenhuma mensagem', en: 'No messages', es: 'Sin mensajes' },
    'inbox.markRead': { pt: 'Marcar como lida', en: 'Mark as read', es: 'Marcar como leída' },
    'inbox.from': { pt: 'De: {0}', en: 'From: {0}', es: 'De: {0}' },
    'inbox.toAll': { pt: 'Para: Todos', en: 'To: Everyone', es: 'Para: Todos' },
    'inbox.toUser': { pt: 'Para: {0}', en: 'To: {0}', es: 'Para: {0}' },
    'inbox.bellTitle': { pt: 'Mensagens', en: 'Messages', es: 'Mensajes' },
    'inbox.unreadCount': { pt: '{0} não lida(s)', en: '{0} unread', es: '{0} sin leer' },
    'inbox.sentSuccess': { pt: 'Mensagem enviada com sucesso', en: 'Message sent successfully', es: 'Mensaje enviado con éxito' },
    'inbox.sentFail': { pt: 'Falha ao enviar mensagem', en: 'Failed to send message', es: 'Error al enviar mensaje' },
    'inbox.batchScheduled': {
      pt: 'Enviadas hoje: {0}/{1}. Restantes {2} agendadas para os próximos {3} dias (próxima leva: {4}).',
      en: 'Sent today: {0}/{1}. Remaining {2} scheduled across the next {3} days (next batch: {4}).',
      es: 'Enviadas hoy: {0}/{1}. Restantes {2} programadas para los próximos {3} días (próximo lote: {4}).'
    },
    'inbox.newMessage': { pt: 'Nova mensagem: {0}', en: 'New message: {0}', es: 'Nuevo mensaje: {0}' },
    'inbox.compose': { pt: 'Nova Mensagem', en: 'New Message', es: 'Nuevo Mensaje' },
    'inbox.subject': { pt: 'Assunto', en: 'Subject', es: 'Asunto' },
    'inbox.body': { pt: 'Mensagem', en: 'Message', es: 'Mensaje' },
    'inbox.recipient': { pt: 'Destinatário', en: 'Recipient', es: 'Destinatario' },
    'inbox.recipientAll': { pt: 'Todos os colaboradores', en: 'All contributors', es: 'Todos los colaboradores' },
    'inbox.send': { pt: 'Enviar', en: 'Send', es: 'Enviar' },
    'inbox.cancel': { pt: 'Cancelar', en: 'Cancel', es: 'Cancelar' },
    'inbox.subjectPlaceholder': { pt: 'Assunto da mensagem...', en: 'Message subject...', es: 'Asunto del mensaje...' },
    'inbox.bodyPlaceholder': { pt: 'Escreva sua mensagem...', en: 'Write your message...', es: 'Escribe tu mensaje...' },
    'inbox.emailSent': { pt: '(e-mail enviado)', en: '(email sent)', es: '(correo enviado)' },
    'inbox.emailNotSent': { pt: '(sem e-mail)', en: '(no email)', es: '(sin correo)' },
    'inbox.confirmSendAll': { pt: 'Enviar esta mensagem para todos os colaboradores?', en: 'Send this message to all contributors?', es: '¿Enviar este mensaje a todos los colaboradores?' },
    'inbox.confirmSendUser': { pt: 'Enviar esta mensagem para {0}?', en: 'Send this message to {0}?', es: '¿Enviar este mensaje a {0}?' },
    'inbox.confirmSend': { pt: 'Confirmar envio', en: 'Confirm send', es: 'Confirmar envío' },
    'inbox.reply': { pt: 'Responder', en: 'Reply', es: 'Responder' },
    'inbox.sendToAdmin': { pt: 'Enviar mensagem aos administradores', en: 'Send message to administrators', es: 'Enviar mensaje a los administradores' },
    'inbox.allowReply': { pt: 'Permitir respostas', en: 'Allow replies', es: 'Permitir respuestas' },
    'inbox.noReplyNotice': { pt: 'Este é um aviso — não é possível responder', en: 'This is a notice — replies are not allowed', es: 'Este es un aviso — no se puede responder' },
    'inbox.confirmSendAdmin': { pt: 'Enviar esta mensagem para os administradores?', en: 'Send this message to the administrators?', es: '¿Enviar este mensaje a los administradores?' },
    'inbox.toAdmins': { pt: 'Para: Administradores', en: 'To: Administrators', es: 'Para: Administradores' },
    'inbox.replyTo': { pt: 'Resposta', en: 'Reply', es: 'Respuesta' },
    'inbox.confirmRecipientBatch': { pt: '{0} colaboradores selecionados', en: '{0} selected contributors', es: '{0} colaboradores seleccionados' },
    'inbox.confirmRecipientSuperadmins': { pt: 'Administradores da Leucaena.Earth', en: 'Leucaena.Earth Administrators', es: 'Administradores de Leucaena.Earth' },
    'inbox.selectAll': { pt: 'Selecionar tudo', en: 'Select all', es: 'Seleccionar todo' },
    'inbox.deselectAll': { pt: 'Desmarcar tudo', en: 'Deselect all', es: 'Desmarcar todo' },
    'inbox.batchDelete': { pt: 'Apagar', en: 'Delete', es: 'Eliminar' },
    'inbox.batchMarkRead': { pt: 'Marcar lido', en: 'Mark read', es: 'Marcar leído' },
    'inbox.batchMarkUnread': { pt: 'Marcar não lido', en: 'Mark unread', es: 'Marcar no leído' },
    'inbox.batchSelected': { pt: '{0} selecionada(s)', en: '{0} selected', es: '{0} seleccionada(s)' },
    'inbox.batchDeleteConfirm': { pt: 'Apagar {0} mensagem(ns) permanentemente?', en: 'Delete {0} message(s) permanently?', es: '¿Eliminar {0} mensaje(s) permanentemente?' },
    'inbox.batchDeleteSuccess': { pt: '{0} mensagem(ns) apagada(s)', en: '{0} message(s) deleted', es: '{0} mensaje(s) eliminado(s)' },
    'inbox.batchReadSuccess': { pt: 'Marcado como lido', en: 'Marked as read', es: 'Marcado como leído' },
    'inbox.batchUnreadSuccess': { pt: 'Marcado como não lido', en: 'Marked as unread', es: 'Marcado como no leído' },
    'inbox.draftSaved': { pt: 'Rascunho salvo', en: 'Draft saved', es: 'Borrador guardado' },
    'inbox.draftRestored': { pt: 'Rascunho restaurado', en: 'Draft restored', es: 'Borrador restaurado' },
    'inbox.recipients': { pt: 'Destinatários', en: 'Recipients', es: 'Destinatarios' },
    'inbox.recipientsCount': { pt: '{0} destinatários', en: '{0} recipients', es: '{0} destinatarios' },
    'inbox.recipientsAllCollab': { pt: 'Todos os colaboradores ({0})', en: 'All contributors ({0})', es: 'Todos los colaboradores ({0})' },
    'inbox.recipientsLoading': { pt: 'Carregando destinatários…', en: 'Loading recipients…', es: 'Cargando destinatarios…' },
    'inbox.recipientStatus.sent': { pt: 'enviado', en: 'sent', es: 'enviado' },
    'inbox.recipientStatus.pending': { pt: 'pendente', en: 'pending', es: 'pendiente' },
    'inbox.recipientStatus.failed': { pt: 'falhou', en: 'failed', es: 'falló' },
    'inbox.toRecipients': { pt: 'Para: {0}', en: 'To: {0}', es: 'Para: {0}' },
    'inbox.threadCount': { pt: '{0} mensagens', en: '{0} messages', es: '{0} mensajes' }
  };

  function t(key, ...args) {
    const entry = T[key];
    if (!entry) return key;
    let str = entry[currentLang] || entry['pt'] || key;
    args.forEach((arg, i) => {
      str = str.replace(`{${i}}`, arg);
    });
    return str;
  }

  function tHtml(key, ...args) {
    return t(key, ...args);
  }

  function getLang() { return currentLang; }

  function setLang(lang) {
    if (!['pt', 'en', 'es'].includes(lang)) return;
    const prev = currentLang;
    currentLang = lang;
    localStorage.setItem('leucena_lang', lang);
    if (prev !== lang && typeof LeucenaApp !== 'undefined' && LeucenaApp.logEvent) {
      LeucenaApp.logEvent('lang_change', null, null, { from: prev, to: lang });
    }
    translatePage();
  }

  function translatePage() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = val;
      } else {
        el.textContent = val;
      }
    });

    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });

    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      const touchKey = key + 'Touch';
      el.title = (isTouch && T[touchKey]) ? t(touchKey) : t(key);
    });

    if (typeof LeucenaMap !== 'undefined' && LeucenaMap.refreshLabelToggleTitleForLang) {
      LeucenaMap.refreshLabelToggleTitleForLang();
    }

    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.refreshLegendToggleTitleForLang) {
      LeucenaApp.refreshLegendToggleTitleForLang();
    }

    if (typeof LeucenaApp !== 'undefined' && LeucenaApp.refreshStreetViewTitleForLang) {
      LeucenaApp.refreshStreetViewTitleForLang();
    }

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
    });

    translateGuideModal();
    translateDocsModal();
    updateLangDropdownLabel();
  }

  function updateLangDropdownLabel() {
    const btn = document.getElementById('lang-btn-label');
    if (btn) btn.textContent = currentLang.toUpperCase();
  }

  function translateGuideModal() {
    const leucenaPage = document.getElementById('guide-leucena-content');
    const cartilhasPage = document.getElementById('guide-cartilhas-content');
    const howtoPage = document.getElementById('guide-howto-content');
    const mediaPage = document.getElementById('guide-media-content');
    const collabPage = document.getElementById('guide-collaborate-content');
    const aboutPage = document.getElementById('guide-about-content');
    if (!leucenaPage || !howtoPage) return;

    if (currentLang === 'en') {
      leucenaPage.innerHTML = getLeucenaContentEN();
      if (cartilhasPage) cartilhasPage.innerHTML = getCartilhasContentEN();
      howtoPage.innerHTML = getHowtoContentEN();
      if (mediaPage) mediaPage.innerHTML = getMediaContentEN();
      if (collabPage) collabPage.innerHTML = getCollaborateContentEN();
    } else if (currentLang === 'es') {
      leucenaPage.innerHTML = getLeucenaContentES();
      if (cartilhasPage) cartilhasPage.innerHTML = getCartilhasContentES();
      howtoPage.innerHTML = getHowtoContentES();
      if (mediaPage) mediaPage.innerHTML = getMediaContentES();
      if (collabPage) collabPage.innerHTML = getCollaborateContentES();
    } else {
      leucenaPage.innerHTML = getLeucenaContentPT();
      if (cartilhasPage) cartilhasPage.innerHTML = getCartilhasContentPT();
      howtoPage.innerHTML = getHowtoContentPT();
      if (mediaPage) mediaPage.innerHTML = getMediaContentPT();
      if (collabPage) collabPage.innerHTML = getCollaborateContentPT();
    }
    // aboutPage (Quem Somos) is filled dynamically via API when user opens it
  }

  function translateDocsModal() {
    const docsContent = document.getElementById('docs-inner-content');
    if (!docsContent) return;
    const now = new Date();
    if (currentLang === 'en') {
      const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
      docsContent.innerHTML = getDocsEN(months[now.getMonth()], now.getFullYear());
    } else if (currentLang === 'es') {
      const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
      docsContent.innerHTML = getDocsES(months[now.getMonth()], now.getFullYear());
    } else {
      const months = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
      docsContent.innerHTML = getDocsPT(months[now.getMonth()], now.getFullYear());
    }
  }

  // ── Leucena content per language ──

  function getCartilhasCreditsHTML(lang) {
    const gadeHref = 'https://www.esalq.usp.br/svcex/content/grupo-de-adequa%C3%A7%C3%A3o-ambiental-gade';
    if (lang === 'en') {
      return `<div class="guide-cartilhas-credits"><img src="/img/team/rafael-menassi.jpg" alt="Rafael Perin Menassi" width="64" height="64"><div><strong>Credits</strong><p>Produced by <a href="${gadeHref}" target="_blank" rel="noopener noreferrer">GADE — Environmental Adequacy Group at USP/ESALQ</a>, with coordination and authorship led by <strong>Rafael Perin Menassi</strong>, a member of the <strong>leucaena.earth</strong> team. <a href="https://www.instagram.com/gade.esalq/" target="_blank" rel="noopener noreferrer">@gade.esalq</a> · <a href="https://www.linkedin.com/in/rafael-perin-menassi-7b591139a/" target="_blank" rel="noopener noreferrer">LinkedIn</a></p></div></div>`;
    }
    if (lang === 'es') {
      return `<div class="guide-cartilhas-credits"><img src="/img/team/rafael-menassi.jpg" alt="Rafael Perin Menassi" width="64" height="64"><div><strong>Créditos</strong><p>Elaboradas por el <a href="${gadeHref}" target="_blank" rel="noopener noreferrer">GADE — Grupo de Adecuación Ambiental de la USP/ESALQ</a>, con coordinación y autoría liderada por <strong>Rafael Perin Menassi</strong>, miembro del equipo <strong>leucaena.earth</strong>. <a href="https://www.instagram.com/gade.esalq/" target="_blank" rel="noopener noreferrer">@gade.esalq</a> · <a href="https://www.linkedin.com/in/rafael-perin-menassi-7b591139a/" target="_blank" rel="noopener noreferrer">LinkedIn</a></p></div></div>`;
    }
    return `<div class="guide-cartilhas-credits"><img src="/img/team/rafael-menassi.jpg" alt="Rafael Perin Menassi" width="64" height="64"><div><strong>Créditos</strong><p>Elaboradas pelo <a href="${gadeHref}" target="_blank" rel="noopener noreferrer">GADE — Grupo de Adequação Ambiental da USP/ESALQ</a>, com coordenação e autoria liderada por <strong>Rafael Perin Menassi</strong>, membro da equipe <strong>leucaena.earth</strong>. <a href="https://www.instagram.com/gade.esalq/" target="_blank" rel="noopener noreferrer">@gade.esalq</a> · <a href="https://www.linkedin.com/in/rafael-perin-menassi-7b591139a/" target="_blank" rel="noopener noreferrer">LinkedIn</a></p></div></div>`;
  }

  function getCartilhasContentPT() {
    return `<h2>Cartilhas GADE</h2>
<p>Dois guias práticos em PDF sobre <em>Leucaena leucocephala</em>, elaborados pelo <strong>GADE — Grupo de Adequação Ambiental da USP/ESALQ</strong>.</p>
<div class="guide-cartilha-links">
  <a class="guide-cartilha-link" href="/docs/gade-identificacao-leucaena-leucocephala.pdf" target="_blank" rel="noopener noreferrer"><span class="guide-cartilha-kicker">Identificação</span><strong>Cartilha de Identificação da Leucena</strong><span>Como reconhecer a espécie e diferenciá-la de semelhantes · PDF</span></a>
  <a class="guide-cartilha-link" href="/docs/gade-controle-leucaena-leucocephala.pdf" target="_blank" rel="noopener noreferrer"><span class="guide-cartilha-kicker">Controle</span><strong>Cartilha de Controle da Leucena</strong><span>Orientações práticas de manejo e controle · PDF</span></a>
</div>
${getCartilhasCreditsHTML('pt')}`;
  }

  function getCartilhasContentEN() {
    return `<h2>GADE Guides</h2>
<p>Two practical PDF guides on <em>Leucaena leucocephala</em>, produced by <strong>GADE — Environmental Adequacy Group at USP/ESALQ</strong>.</p>
<div class="guide-cartilha-links">
  <a class="guide-cartilha-link" href="/docs/gade-identificacao-leucaena-leucocephala.pdf" target="_blank" rel="noopener noreferrer"><span class="guide-cartilha-kicker">Identification</span><strong>Leucaena Identification Guide</strong><span>How to recognize the species and tell it apart from look-alikes · PDF</span></a>
  <a class="guide-cartilha-link" href="/docs/gade-controle-leucaena-leucocephala.pdf" target="_blank" rel="noopener noreferrer"><span class="guide-cartilha-kicker">Control</span><strong>Leucaena Control Guide</strong><span>Practical management and control guidance · PDF</span></a>
</div>
${getCartilhasCreditsHTML('en')}`;
  }

  function getCartilhasContentES() {
    return `<h2>Guías GADE</h2>
<p>Dos guías prácticas en PDF sobre <em>Leucaena leucocephala</em>, elaboradas por el <strong>GADE — Grupo de Adecuación Ambiental de la USP/ESALQ</strong>.</p>
<div class="guide-cartilha-links">
  <a class="guide-cartilha-link" href="/docs/gade-identificacao-leucaena-leucocephala.pdf" target="_blank" rel="noopener noreferrer"><span class="guide-cartilha-kicker">Identificación</span><strong>Guía de Identificación de la Leucaena</strong><span>Cómo reconocer la especie y diferenciarla de similares · PDF</span></a>
  <a class="guide-cartilha-link" href="/docs/gade-controle-leucaena-leucocephala.pdf" target="_blank" rel="noopener noreferrer"><span class="guide-cartilha-kicker">Control</span><strong>Guía de Control de la Leucaena</strong><span>Orientaciones prácticas de manejo y control · PDF</span></a>
</div>
${getCartilhasCreditsHTML('es')}`;
  }

  function getLeucenaContentPT() {
    return `<h2>O que é Leucena?</h2>
<div class="guide-photos"><figure><img src="/img/leucena-tree.jpg" alt="Árvore de Leucena"><figcaption>Leucena em área urbana: porte típico da espécie</figcaption></figure><figure><img src="/img/leucena-detail.jpg" alt="Detalhes da Leucena"><figcaption>Flores esféricas brancas, folhas bipinadas e vagens</figcaption></figure></div>
<h3>Identificação</h3><p><em>Leucaena leucocephala</em>, conhecida popularmente como <strong>leucena</strong>, é uma árvore ou arbusto tropical da família das leguminosas (Fabaceae). Suas características mais marcantes para identificação são:</p><ul><li><strong>Folhas bipinadas</strong>: compostas por muitos folíolos pequenos e alinhados, dando aparência de "pena"</li><li><strong>Flores esféricas brancas</strong>: inflorescências em formato de "pompom" ou "bolinha" branca</li><li><strong>Vagens achatadas</strong>: marrons quando maduras, contendo várias sementes</li><li><strong>Porte médio</strong>: geralmente entre 5 e 15 metros de altura</li></ul>
<h3>Origem e história</h3><p>Originária da América Central e do México, a leucena foi amplamente introduzida em regiões tropicais do mundo todo, incluindo o Brasil, a partir da década de 1940. Inicialmente, foi promovida como forrageira, para reflorestamento, adubação verde e fixação de nitrogênio no solo.</p>
<h3>Por que é invasora?</h3><p>Apesar de seus usos iniciais, a leucena tornou-se uma das <strong>100 piores espécies invasoras do mundo</strong> segundo a IUCN:</p><ul><li><strong>Crescimento rápido</strong>: até 3 metros por ano</li><li><strong>Produção massiva de sementes</strong>: milhares de sementes viáveis por ano</li><li><strong>Efeitos alelopáticos</strong>: libera substâncias que inibem outras plantas</li><li><strong>Formação de monoculturas</strong>: impede a regeneração da vegetação nativa</li><li><strong>Tolerância a condições adversas</strong>: resiste a secas e solos pobres</li></ul><p>No estado de São Paulo, a leucena é encontrada em áreas urbanas, margens de rodovias, terrenos baldios e bordas de fragmentos florestais.</p>
<p class="guide-cartilhas-inline">Materiais em PDF: <a href="#cartilhas">Cartilhas de Identificação e Controle (GADE/ESALQ)</a>.</p>`;
  }

  function getLeucenaContentEN() {
    return `<h2>What is Leucaena?</h2>
<div class="guide-photos"><figure><img src="/img/leucena-tree.jpg" alt="Leucaena tree"><figcaption>Leucaena in an urban area: typical species form</figcaption></figure><figure><img src="/img/leucena-detail.jpg" alt="Leucaena details"><figcaption>White spherical flowers, bipinnate leaves and seed pods</figcaption></figure></div>
<h3>Identification</h3><p><em>Leucaena leucocephala</em>, commonly known as <strong>white leadtree</strong> or <strong>leucaena</strong>, is a tropical tree or shrub in the legume family (Fabaceae). Key identification features include:</p><ul><li><strong>Bipinnate leaves</strong>: composed of many small, aligned leaflets, giving a "feathery" appearance</li><li><strong>White spherical flowers</strong>: globe-shaped inflorescences resembling "pompoms"</li><li><strong>Flat seed pods</strong>: brown when mature, containing several seeds</li><li><strong>Medium size</strong>: typically 5 to 15 meters tall</li></ul>
<h3>Origin and history</h3><p>Native to Central America and Mexico, leucaena was widely introduced to tropical regions worldwide, including Brazil, from the 1940s onward. It was initially promoted as fodder, for reforestation, green manure, and nitrogen fixation in soil.</p>
<h3>Why is it invasive?</h3><p>Despite its initial uses, leucaena has become one of the <strong>100 worst invasive species in the world</strong> according to the IUCN:</p><ul><li><strong>Rapid growth</strong>: up to 3 meters per year</li><li><strong>Massive seed production</strong>: thousands of viable seeds per year</li><li><strong>Allelopathic effects</strong>: releases chemicals that inhibit other plants</li><li><strong>Monoculture formation</strong>: prevents native vegetation regeneration</li><li><strong>Tolerance to adverse conditions</strong>: withstands droughts and poor soils</li></ul><p>In the state of São Paulo, leucaena is found in urban areas, road margins, vacant lots, and forest fragment edges.</p>
<p class="guide-cartilhas-inline">PDF materials: <a href="#cartilhas">Identification and Control Guides (GADE/ESALQ)</a>.</p>`;
  }

  function getLeucenaContentES() {
    return `<h2>¿Qué es la Leucaena?</h2>
<div class="guide-photos"><figure><img src="/img/leucena-tree.jpg" alt="Árbol de Leucaena"><figcaption>Leucaena en área urbana: porte típico de la especie</figcaption></figure><figure><img src="/img/leucena-detail.jpg" alt="Detalles de Leucaena"><figcaption>Flores esféricas blancas, hojas bipinnadas y vainas</figcaption></figure></div>
<h3>Identificación</h3><p><em>Leucaena leucocephala</em>, conocida popularmente como <strong>leucaena</strong>, es un árbol o arbusto tropical de la familia de las leguminosas (Fabaceae). Sus características más distintivas son:</p><ul><li><strong>Hojas bipinnadas</strong>: compuestas por muchos folíolos pequeños y alineados, con apariencia de "pluma"</li><li><strong>Flores esféricas blancas</strong>: inflorescencias en forma de "pompón" blanco</li><li><strong>Vainas aplanadas</strong>: marrones cuando maduras, con varias semillas</li><li><strong>Porte medio</strong>: generalmente entre 5 y 15 metros de altura</li></ul>
<h3>Origen e historia</h3><p>Originaria de América Central y México, la leucaena fue introducida ampliamente en regiones tropicales de todo el mundo, incluido Brasil, a partir de la década de 1940. Fue promovida como forrajera, para reforestación, abono verde y fijación de nitrógeno.</p>
<h3>¿Por qué es invasora?</h3><p>A pesar de sus usos iniciales, la leucaena se ha convertido en una de las <strong>100 peores especies invasoras del mundo</strong> según la UICN:</p><ul><li><strong>Crecimiento rápido</strong>: hasta 3 metros por año</li><li><strong>Producción masiva de semillas</strong>: miles de semillas viables por año</li><li><strong>Efectos alelopáticos</strong>: libera sustancias que inhiben otras plantas</li><li><strong>Formación de monocultivos</strong>: impide la regeneración de la vegetación nativa</li><li><strong>Tolerancia a condiciones adversas</strong>: resiste sequías y suelos pobres</li></ul><p>En el estado de São Paulo, la leucaena se encuentra en áreas urbanas, márgenes de carreteras, terrenos baldíos y bordes de fragmentos forestales.</p>
<p class="guide-cartilhas-inline">Materiales en PDF: <a href="#cartilhas">Guías de Identificación y Control (GADE/ESALQ)</a>.</p>`;
  }

  // ── How-to content per language ──

  var ICO = {
    draw: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5"/></svg>',
    edit: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    del: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>',
    hole: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="2 2 22 2 22 22 2 22"/><polygon points="7 7 17 7 17 17 7 17" stroke-dasharray="3 2"/></svg>',
    sel: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"/></svg>',
    unlock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 019.9-1"/></svg>',
    sv: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><line x1="2" y1="12" x2="22" y2="12"/></svg>',
    home: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    lock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>'
  };

  function btn(icon, label, special) {
    return '<span class="guide-btn-ref' + (special ? ' guide-btn-special' : '') + '">' + icon + ' ' + label + '</span>';
  }

  function step(num, title, body) {
    return '<div class="guide-step-card"><h3><span class="guide-step-num">' + num + '</span>' + title + '</h3>' + body + '</div>';
  }

  function getHowtoContentPT() {
    return '<h2>Como fazer o mapeamento</h2>' +
    '<div class="guide-objective"><strong>Objetivo:</strong> Criar polígonos ao redor de <strong>aglomerados de leucena</strong> (áreas onde há duas ou mais leucenas juntas) visíveis na imagem de satélite. Cada ponto verde no mapa representa uma ocorrência registrada: sua tarefa é desenhar polígonos que cubram esses pontos e a área de leucena ao redor deles.</div>' +

    '<div class="guide-video"><h3>📺 Vídeo tutorial</h3><p>Assista ao vídeo abaixo para ver o passo a passo completo do mapeamento:</p><div class="guide-video-wrapper"><iframe src="https://www.youtube.com/embed/S7NCnasL1oQ" title="Como mapear no leucaena.earth" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div></div>' +

    step(1, 'Crie sua conta', '<p>No canto superior direito, clique em <strong>"Entrar"</strong>. Você pode usar sua <strong>conta Google</strong> ou criar uma conta com <strong>nome de usuário e senha</strong>.</p>') +

    step(2, 'Complete seu perfil', '<p>Após o primeiro login, clique no seu <strong>nome/avatar</strong> no canto superior direito para abrir o perfil. Preencha:</p>' +
      '<ul>' +
      '<li><strong>Nome completo</strong> e <strong>nome de usuário</strong></li>' +
      '<li><strong>Foto de perfil</strong> (clique no avatar para escolher uma imagem)</li>' +
      '<li><strong>Ocupação</strong> (ex: estudante, pesquisador, biólogo)</li>' +
      '</ul>' +
      '<p>Seu perfil é exibido na página de colaboradores do projeto.</p>') +

    step(3, 'Entenda o mapa', '<p>O mapa está dividido em <strong>células (quadrados)</strong>. Cada célula tem um status indicado pela cor:</p>' +
      '<ul>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:#7c3aed;vertical-align:middle;margin-right:6px"></span><strong>Roxo</strong>: Ainda não finalizado (priorize estas!)</li>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;border:2px solid #eab308;vertical-align:middle;margin-right:6px"></span><strong>Amarelo (vazado)</strong>: Em uso por outro colaborador</li>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:#FFFF59;vertical-align:middle;margin-right:6px"></span><strong>Amarelo</strong>: Mapeando (possui polígonos, mas não finalizado)</li>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:#d4d4d8;vertical-align:middle;margin-right:6px"></span><strong>Cinza</strong>: Sem pontos de ocorrência</li>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:#22c55e;vertical-align:middle;margin-right:6px"></span><strong>Verde</strong>: Finalizado</li>' +
      '</ul>' +
      '<p>Clique em qualquer célula para ver seu status e informações na barra lateral.</p>') +

    step(4, 'Explore a barra lateral', '<p>A barra lateral (acessível pelo botão ☰ no canto superior esquerdo) contém:</p>' +
      '<ul>' +
      '<li><strong>Informações da célula</strong>: ao clicar em qualquer célula, esse cartão aparece destacado <em>no topo da barra lateral</em> mostrando status, quem está editando e os polígonos existentes</li>' +
      '<li><strong>Barra de progresso</strong>: percentual de conclusão do mapeamento geral</li>' +
      '<li><strong>Filtros</strong>: clique no ▾ para expandir/recolher. Filtre por status das células, fontes dos pontos de ocorrência (Crowdmapping, iNaturalist, GBIF, Instituto Horus, SpeciesLink) e polígonos de leucena</li>' +
      '<li><strong>Ranking</strong>: sua posição entre os colaboradores baseada na quantidade de polígonos criados</li>' +
      '<li><strong>Busca por ID</strong>: a busca é flexível — digitar "kx330" já encontra "KX-330-1"</li>' +
      '</ul>') +

    step(5, 'Bloqueie a célula', '<p>Clique no botão ' + btn(ICO.lock, 'Bloquear e Editar') + ' na barra lateral. A célula ficará reservada para você e o <strong>painel flutuante de edição</strong> aparece no mapa, com as ferramentas em três grupos rotulados:</p>' +
      '<ul>' +
      '<li><strong>Polígonos</strong>: ' + btn(ICO.draw, 'Desenhar') + ' · ' + btn(ICO.edit, 'Editar') + ' · ' + btn(ICO.del, 'Excluir') + ' · ' + btn(ICO.hole, 'Buraco', true) + '</li>' +
      '<li><strong>Pontos</strong>: Add Pontos · Remover Pontos</li>' +
      '<li><strong>Utilitários</strong>: ' + btn(ICO.sv, 'Street View') + ' · ' + btn(ICO.unlock, 'Desbloquear') + '</li>' +
      '</ul>' +
      '<div class="guide-warning"><strong>Importante:</strong> Enquanto a célula estiver bloqueada, nenhum outro usuário pode editá-la. Lembre-se de desbloquear quando terminar!</div>') +

    step(6, 'Desenhe os polígonos', '<p>Localize os <strong>aglomerados de leucena</strong> na imagem de satélite (áreas onde há duas ou mais leucenas juntas) e use o botão:</p>' +
      '<p>' + btn(ICO.draw, 'Desenhar') + ': Clique no mapa para criar os vértices do polígono. Cada clique adiciona um ponto. Para <strong>fechar o polígono</strong>, clique no primeiro ponto (ele ficará destacado) ou dê um <strong>duplo-clique</strong>.</p>' +
      '<ul>' +
      '<li>Mínimo de <strong>3 vértices</strong> para formar um polígono.</li>' +
      '<li>O polígono deve <strong>cobrir toda a área de leucena</strong> visível, incluindo os pontos de ocorrência próximos.</li>' +
      '<li>Priorize <strong>aglomerados</strong>: áreas com várias árvores juntas.</li>' +
      '</ul>' +
      '<p>Durante o desenho, dois botões auxiliares aparecem:</p>' +
      '<ul>' +
      '<li><strong>Desfazer</strong>: remove o último vértice adicionado (também acionável por <strong>Ctrl+Z</strong>)</li>' +
      '<li><strong>Concluir desenho</strong>: fecha o polígono (também acionável por <strong>Enter</strong>). Aparece após 3 vértices.</li>' +
      '</ul>') +

    step(7, 'Edite os polígonos', '<p>Precisa ajustar um polígono que já desenhou? Use:</p>' +
      '<p>' + btn(ICO.edit, 'Editar') + ': Clique no polígono e arraste os vértices (pontos brancos) para reposicioná-los. Você também pode arrastar o ponto médio entre dois vértices para criar um novo vértice.</p>') +

    step(8, 'Crie buracos nos polígonos', '<p>Se dentro de um polígono grande houver uma área <strong>sem leucena</strong> (por exemplo, um prédio ou estrada), use:</p>' +
      '<p>' + btn(ICO.hole, 'Criar buraco', true) + ': Primeiro clique no polígono-alvo (ele ficará destacado com borda laranja). Em seguida, desenhe o contorno da área interna que <strong>não</strong> é leucena. Esse recorte será excluído do polígono.</p>') +

    step(9, 'Exclua polígonos', '<p>Desenhou um polígono errado? Use:</p>' +
      '<p>' + btn(ICO.del, 'Excluir') + ': Clique no polígono que deseja remover. Uma confirmação será exibida antes da exclusão.</p>' +
      '<div class="guide-warning"><strong>Nota:</strong> Você só pode excluir polígonos que <strong>você mesmo</strong> desenhou.</div>') +

    step(10, 'Use o Street View', '<p>Na dúvida se a vegetação é leucena? Use:</p>' +
      '<p>' + btn(ICO.sv, 'Street View') + ': Clique no botão (no painel flutuante ou na barra inferior, atalho <strong>Shift+S</strong>) e depois clique em qualquer ponto do mapa coberto pela linha azul. Uma janela do Google Street View abrirá no local, permitindo que você confirme visualmente a espécie. Procure pelas características: folhas bipinadas, flores brancas esféricas e vagens.</p>' +
      '<ul>' +
      '<li><strong>Redimensione o painel</strong>: arraste a borda entre o mapa e o Street View para cima ou para baixo (o tamanho fica salvo no seu navegador).</li>' +
      '<li><strong>Direção de visada</strong>: um pontinho verde aparece no mapa indicando a posição e o sentido para onde você está olhando no panorama.</li>' +
      '<li><strong>Edição pausada</strong>: enquanto o Street View estiver ativo, as ferramentas de polígonos e pontos ficam temporariamente desabilitadas para que você consiga clicar nas linhas azuis de cobertura. Os ícones também ficam compactos para liberar espaço.</li>' +
      '</ul>') +

    step(11, 'Desbloqueie a célula', '<p>Quando terminar o trabalho na célula, clique no botão:</p>' +
      '<p>' + btn(ICO.unlock, 'Desbloquear') + ' na barra inferior. Um modal aparecerá com duas opções:</p>' +
      '<ul>' +
      '<li>' + btn(ICO.check, 'Finalizado') + ': Marque se <strong>todos</strong> os pontos de ocorrência válidos estiverem cobertos por polígonos. O sistema verificará automaticamente.</li>' +
      '<li>' + btn('', 'Ainda não finalizado') + ': Use se você ainda precisa voltar depois, ou se não conseguiu cobrir todos os pontos.</li>' +
      '</ul>') +

    step(12, 'Mensagens (Inbox)', '<p>O ícone de <strong>sininho</strong> 🔔 na barra superior mostra suas mensagens. Um número vermelho indica mensagens não lidas.</p>' +
      '<ul>' +
      '<li>Você pode <strong>enviar mensagens</strong> para os administradores do projeto (dúvidas, sugestões, relatos de problemas)</li>' +
      '<li>Quando um administrador enviar uma mensagem para os colaboradores, você receberá uma <strong>notificação em tempo real</strong></li>' +
      '<li>Se a mensagem permitir resposta, um botão <strong>"Responder"</strong> estará disponível</li>' +
      '</ul>') +

    '<div class="guide-tip"><strong>Dicas úteis:</strong>' +
    '<ul style="margin-top:6px">' +
    '<li>Use o botão ' + btn(ICO.home, 'Home') + ' para recentrar na célula ou voltar à visão geral.</li>' +
    '<li>Alterne entre <strong>Satélite</strong> e <strong>Mapa</strong> para melhor visualização das copas das árvores.</li>' +
    '<li>Use <strong>Ctrl+Z</strong> para desfazer a última ação (ao adicionar ou remover pontos).</li>' +
    '<li>Use o <strong>zoom</strong> para ver detalhes das copas: leucenas têm copas arredondadas com tom verde-claro.</li>' +
    '<li>As <strong>coordenadas</strong> (lat, long) aparecem na barra inferior conforme você move o mouse sobre o mapa. <strong>Mantenha o botão direito pressionado por 2 segundos</strong> em qualquer ponto do mapa (inclusive sobre polígonos ou durante edição de célula) para copiar lat,long para a área de transferência.</li>' +
    '<li>A barra inferior à esquerda agora reúne <strong>Legenda</strong>, <strong>Satélite/Mapa</strong>, <strong>Rótulos</strong>, <strong>Idioma</strong> e <strong>Exportar</strong>. Os menus abrem para cima para não serem cortados pela borda da tela.</li>' +
    '<li>O botão de <strong>usuários online</strong> no canto superior direito do mapa mostra quantos colaboradores estão mapeando; clique para ver a lista.</li>' +
    '<li>Acompanhe seu <strong>ranking</strong> na barra lateral para ver sua posição entre os colaboradores.</li>' +
    '<li>Para apagar pontos rapidamente em uma célula bloqueada, use <strong>Add Pontos</strong> / <strong>Remover Pontos</strong> no painel flutuante. Cada ação pode ser desfeita com <strong>Ctrl+Z</strong>.</li>' +
    '</ul></div>';
  }

  function getHowtoContentEN() {
    return '<h2>How to Map</h2>' +
    '<div class="guide-objective"><strong>Objective:</strong> Create polygons around <strong>leucaena clusters</strong> (areas where two or more leucaena trees grow together) visible in the satellite imagery. Each green dot on the map represents a recorded occurrence: your task is to draw polygons covering these points and the leucaena area around them.</div>' +

    '<div class="guide-video"><h3>📺 Video tutorial</h3><p>Watch the video below for a complete step-by-step mapping walkthrough:</p><div class="guide-video-wrapper"><iframe src="https://www.youtube.com/embed/S7NCnasL1oQ" title="How to map on leucaena.earth" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div></div>' +

    step(1, 'Create your account', '<p>In the upper right corner, click <strong>"Sign In"</strong>. You can use your <strong>Google account</strong> or create an account with a <strong>username and password</strong>.</p>') +

    step(2, 'Complete your profile', '<p>After your first login, click your <strong>name/avatar</strong> in the upper right corner to open your profile. Fill in:</p>' +
      '<ul>' +
      '<li><strong>Full name</strong> and <strong>username</strong></li>' +
      '<li><strong>Profile photo</strong> (click the avatar to choose an image)</li>' +
      '<li><strong>Occupation</strong> (e.g. student, researcher, biologist)</li>' +
      '</ul>' +
      '<p>Your profile is displayed on the project\'s contributors page.</p>') +

    step(3, 'Understand the map', '<p>The map is divided into <strong>cells (squares)</strong>. Each cell has a status indicated by its color:</p>' +
      '<ul>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:#7c3aed;vertical-align:middle;margin-right:6px"></span><strong>Purple</strong>: Not yet finished (prioritize these!)</li>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;border:2px solid #eab308;vertical-align:middle;margin-right:6px"></span><strong>Yellow (hollow)</strong>: In use by another collaborator</li>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:#FFFF59;vertical-align:middle;margin-right:6px"></span><strong>Yellow</strong>: Mapping (has polygons but not finished)</li>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:#d4d4d8;vertical-align:middle;margin-right:6px"></span><strong>Gray</strong>: No occurrence points</li>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:#22c55e;vertical-align:middle;margin-right:6px"></span><strong>Green</strong>: Finished</li>' +
      '</ul>' +
      '<p>Click any cell to view its status and information in the sidebar.</p>') +

    step(4, 'Explore the sidebar', '<p>The sidebar (accessible via the ☰ button in the upper left corner) contains:</p>' +
      '<ul>' +
      '<li><strong>Cell information</strong>: when you click any cell, this card appears highlighted <em>at the top of the sidebar</em>, showing status, who is editing, and existing polygons</li>' +
      '<li><strong>Progress bar</strong>: overall mapping completion percentage</li>' +
      '<li><strong>Filters</strong>: click the ▾ to expand/collapse. Filter by cell status, occurrence point sources (Crowdmapping, iNaturalist, GBIF, Instituto Horus, SpeciesLink), and leucaena polygons</li>' +
      '<li><strong>Ranking</strong>: your position among contributors based on the number of polygons created</li>' +
      '<li><strong>ID search</strong>: the search is forgiving — typing "kx330" already finds "KX-330-1"</li>' +
      '</ul>') +

    step(5, 'Lock the cell', '<p>Click the ' + btn(ICO.lock, 'Lock & Edit') + ' button in the sidebar. The cell will be reserved for you and the <strong>floating edit panel</strong> appears on the map, with tools grouped in three labelled sections:</p>' +
      '<ul>' +
      '<li><strong>Polygons</strong>: ' + btn(ICO.draw, 'Draw') + ' · ' + btn(ICO.edit, 'Edit') + ' · ' + btn(ICO.del, 'Delete') + ' · ' + btn(ICO.hole, 'Hole', true) + '</li>' +
      '<li><strong>Points</strong>: Add Points · Remove Points</li>' +
      '<li><strong>Utilities</strong>: ' + btn(ICO.sv, 'Street View') + ' · ' + btn(ICO.unlock, 'Unlock') + '</li>' +
      '</ul>' +
      '<div class="guide-warning"><strong>Important:</strong> While the cell is locked, no other user can edit it. Remember to unlock when you\'re done!</div>') +

    step(6, 'Draw the polygons', '<p>Locate <strong>leucaena clusters</strong> in the satellite imagery (areas where two or more leucaena trees grow together) and use the button:</p>' +
      '<p>' + btn(ICO.draw, 'Draw') + ': Click on the map to create polygon vertices. Each click adds a point. To <strong>close the polygon</strong>, click on the first point (it will be highlighted) or <strong>double-click</strong>.</p>' +
      '<ul>' +
      '<li>Minimum of <strong>3 vertices</strong> to form a polygon.</li>' +
      '<li>The polygon should <strong>cover the entire leucaena area</strong> visible, including nearby occurrence points.</li>' +
      '<li>Prioritize <strong>clusters</strong>: areas with multiple trees grouped together.</li>' +
      '</ul>' +
      '<p>While drawing, two helper buttons appear:</p>' +
      '<ul>' +
      '<li><strong>Undo</strong>: removes the last added vertex (also via <strong>Ctrl+Z</strong>)</li>' +
      '<li><strong>Finish drawing</strong>: closes the polygon (also via <strong>Enter</strong>). Appears after 3 vertices.</li>' +
      '</ul>') +

    step(7, 'Edit the polygons', '<p>Need to adjust a polygon you already drew? Use:</p>' +
      '<p>' + btn(ICO.edit, 'Edit') + ': Click the polygon and drag the vertices (white dots) to reposition them. You can also drag the midpoint between two vertices to create a new one.</p>') +

    step(8, 'Create holes in polygons', '<p>If inside a large polygon there is an area <strong>without leucaena</strong> (for example, a building or road), use:</p>' +
      '<p>' + btn(ICO.hole, 'Create hole', true) + ': First click the target polygon (it will be highlighted with an orange border). Then draw the outline of the internal area that is <strong>not</strong> leucaena. This cutout will be excluded from the polygon.</p>') +

    step(9, 'Delete polygons', '<p>Drew a polygon by mistake? Use:</p>' +
      '<p>' + btn(ICO.del, 'Delete') + ': Click the polygon you want to remove. A confirmation will be shown before deletion.</p>' +
      '<div class="guide-warning"><strong>Note:</strong> You can only delete polygons that <strong>you</strong> drew.</div>') +

    step(10, 'Use Street View', '<p>Not sure if the vegetation is leucaena? Use:</p>' +
      '<p>' + btn(ICO.sv, 'Street View') + ': Click the button (in the floating panel or in the bottom toolbar — shortcut <strong>Shift+S</strong>), then click anywhere on the map covered by the blue line. A Google Street View window will open at that location, allowing you to visually confirm the species. Look for: bipinnate leaves, white spherical flowers, and seed pods.</p>' +
      '<ul>' +
      '<li><strong>Resize the pane</strong>: drag the divider between the map and the Street View pane up or down (the size is remembered in your browser).</li>' +
      '<li><strong>Viewing direction</strong>: a small green dot appears on the map showing your position and the direction you are looking at in the panorama.</li>' +
      '<li><strong>Editing paused</strong>: while Street View is active, the polygon and point tools are temporarily disabled so you can click the blue coverage lines. Tool icons also become compact to free up screen space.</li>' +
      '</ul>') +

    step(11, 'Unlock the cell', '<p>When you\'re done working on the cell, click:</p>' +
      '<p>' + btn(ICO.unlock, 'Unlock') + ' in the bottom toolbar. A modal will appear with two options:</p>' +
      '<ul>' +
      '<li>' + btn(ICO.check, 'Finished') + ': Select if <strong>all</strong> valid occurrence points are covered by polygons. The system will verify automatically.</li>' +
      '<li>' + btn('', 'Not yet finished') + ': Use if you still need to come back later, or couldn\'t cover all points.</li>' +
      '</ul>') +

    step(12, 'Messages (Inbox)', '<p>The <strong>bell icon</strong> 🔔 in the top bar shows your messages. A red number indicates unread messages.</p>' +
      '<ul>' +
      '<li>You can <strong>send messages</strong> to the project administrators (questions, suggestions, bug reports)</li>' +
      '<li>When an administrator sends a message to contributors, you\'ll receive a <strong>real-time notification</strong></li>' +
      '<li>If the message allows replies, a <strong>"Reply"</strong> button will be available</li>' +
      '</ul>') +

    '<div class="guide-tip"><strong>Useful tips:</strong>' +
    '<ul style="margin-top:6px">' +
    '<li>Use the ' + btn(ICO.home, 'Home') + ' button to re-center on the cell or return to the overview.</li>' +
    '<li>Switch between <strong>Satellite</strong> and <strong>Map</strong> views for better tree canopy visualization.</li>' +
    '<li>Use <strong>Ctrl+Z</strong> to undo the last action (when adding or removing points).</li>' +
    '<li>Use <strong>zoom</strong> to see canopy details: leucaena has rounded canopies with a light-green tone.</li>' +
    '<li><strong>Coordinates</strong> (lat, long) are shown in the bottom bar as you move the mouse over the map. <strong>Hold the right mouse button for 2 seconds</strong> anywhere on the map (including over polygons or while editing a cell) to copy lat,long to the clipboard.</li>' +
    '<li>The bottom-left toolbar now groups <strong>Legend</strong>, <strong>Satellite/Map</strong>, <strong>Labels</strong>, <strong>Language</strong> and <strong>Export</strong>. Their menus open upward so they\'re never clipped by the screen edge.</li>' +
    '<li>The <strong>online users</strong> button at the top-right of the map shows how many contributors are mapping; click to open the list.</li>' +
    '<li>Track your <strong>ranking</strong> in the sidebar to see your position among contributors.</li>' +
    '<li>To quickly fix occurrence points inside a locked cell, use <strong>Add Points</strong> / <strong>Remove Points</strong> in the floating panel. Each action can be undone with <strong>Ctrl+Z</strong>.</li>' +
    '</ul></div>';
  }

  function getHowtoContentES() {
    return '<h2>Cómo mapear</h2>' +
    '<div class="guide-objective"><strong>Objetivo:</strong> Crear polígonos alrededor de <strong>aglomerados de leucaena</strong> (áreas donde hay dos o más leucaenas juntas) visibles en la imagen satelital. Cada punto verde en el mapa representa una ocurrencia registrada: su tarea es dibujar polígonos que cubran estos puntos y el área de leucaena a su alrededor.</div>' +

    '<div class="guide-video"><h3>📺 Video tutorial</h3><p>Mire el video a continuación para ver el paso a paso completo del mapeo:</p><div class="guide-video-wrapper"><iframe src="https://www.youtube.com/embed/S7NCnasL1oQ" title="Cómo mapear en leucaena.earth" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div></div>' +

    step(1, 'Cree su cuenta', '<p>En la esquina superior derecha, haga clic en <strong>"Iniciar Sesión"</strong>. Puede usar su <strong>cuenta de Google</strong> o crear una cuenta con <strong>nombre de usuario y contraseña</strong>.</p>') +

    step(2, 'Complete su perfil', '<p>Después de su primer inicio de sesión, haga clic en su <strong>nombre/avatar</strong> en la esquina superior derecha para abrir su perfil. Complete:</p>' +
      '<ul>' +
      '<li><strong>Nombre completo</strong> y <strong>nombre de usuario</strong></li>' +
      '<li><strong>Foto de perfil</strong> (haga clic en el avatar para elegir una imagen)</li>' +
      '<li><strong>Ocupación</strong> (ej: estudiante, investigador, biólogo)</li>' +
      '</ul>' +
      '<p>Su perfil se muestra en la página de colaboradores del proyecto.</p>') +

    step(3, 'Entienda el mapa', '<p>El mapa está dividido en <strong>celdas (cuadrados)</strong>. Cada celda tiene un estado indicado por su color:</p>' +
      '<ul>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:#7c3aed;vertical-align:middle;margin-right:6px"></span><strong>Púrpura</strong>: Aún no finalizado (¡priorice estas!)</li>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;border:2px solid #eab308;vertical-align:middle;margin-right:6px"></span><strong>Amarillo (hueco)</strong>: En uso por otro colaborador</li>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:#FFFF59;vertical-align:middle;margin-right:6px"></span><strong>Amarillo</strong>: Mapeando (tiene polígonos pero no finalizado)</li>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:#d4d4d8;vertical-align:middle;margin-right:6px"></span><strong>Gris</strong>: Sin puntos de ocurrencia</li>' +
      '<li><span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:#22c55e;vertical-align:middle;margin-right:6px"></span><strong>Verde</strong>: Finalizado</li>' +
      '</ul>' +
      '<p>Haga clic en cualquier celda para ver su estado e información en la barra lateral.</p>') +

    step(4, 'Explore la barra lateral', '<p>La barra lateral (accesible mediante el botón ☰ en la esquina superior izquierda) contiene:</p>' +
      '<ul>' +
      '<li><strong>Información de la celda</strong>: al hacer clic en cualquier celda, esta tarjeta aparece destacada <em>en la parte superior de la barra lateral</em>, mostrando el estado, quién está editando y los polígonos existentes</li>' +
      '<li><strong>Barra de progreso</strong>: porcentaje de finalización del mapeo general</li>' +
      '<li><strong>Filtros</strong>: haga clic en el ▾ para expandir/colapsar. Filtre por estado de las celdas, fuentes de puntos de ocurrencia (Crowdmapping, iNaturalist, GBIF, Instituto Horus, SpeciesLink) y polígonos de leucaena</li>' +
      '<li><strong>Ranking</strong>: su posición entre los colaboradores basada en la cantidad de polígonos creados</li>' +
      '<li><strong>Búsqueda por ID</strong>: la búsqueda es flexible — escribir "kx330" ya encuentra "KX-330-1"</li>' +
      '</ul>') +

    step(5, 'Bloquee la celda', '<p>Haga clic en el botón ' + btn(ICO.lock, 'Bloquear y Editar') + ' en la barra lateral. La celda quedará reservada para usted y aparecerá el <strong>panel flotante de edición</strong> en el mapa, con las herramientas en tres grupos rotulados:</p>' +
      '<ul>' +
      '<li><strong>Polígonos</strong>: ' + btn(ICO.draw, 'Dibujar') + ' · ' + btn(ICO.edit, 'Editar') + ' · ' + btn(ICO.del, 'Eliminar') + ' · ' + btn(ICO.hole, 'Agujero', true) + '</li>' +
      '<li><strong>Puntos</strong>: Agregar Puntos · Quitar Puntos</li>' +
      '<li><strong>Utilidades</strong>: ' + btn(ICO.sv, 'Street View') + ' · ' + btn(ICO.unlock, 'Desbloquear') + '</li>' +
      '</ul>' +
      '<div class="guide-warning"><strong>Importante:</strong> Mientras la celda esté bloqueada, ningún otro usuario puede editarla. ¡Recuerde desbloquear cuando termine!</div>') +

    step(6, 'Dibuje los polígonos', '<p>Localice los <strong>aglomerados de leucaena</strong> en la imagen satelital (áreas donde hay dos o más leucaenas juntas) y use el botón:</p>' +
      '<p>' + btn(ICO.draw, 'Dibujar') + ': Haga clic en el mapa para crear los vértices del polígono. Cada clic agrega un punto. Para <strong>cerrar el polígono</strong>, haga clic en el primer punto (estará resaltado) o haga <strong>doble clic</strong>.</p>' +
      '<ul>' +
      '<li>Mínimo de <strong>3 vértices</strong> para formar un polígono.</li>' +
      '<li>El polígono debe <strong>cubrir toda el área de leucaena</strong> visible, incluyendo los puntos de ocurrencia cercanos.</li>' +
      '<li>Priorice <strong>aglomerados</strong>: áreas con varios árboles juntos.</li>' +
      '</ul>' +
      '<p>Durante el dibujo, dos botones auxiliares aparecen:</p>' +
      '<ul>' +
      '<li><strong>Deshacer</strong>: elimina el último vértice agregado (también con <strong>Ctrl+Z</strong>)</li>' +
      '<li><strong>Finalizar dibujo</strong>: cierra el polígono (también con <strong>Enter</strong>). Aparece después de 3 vértices.</li>' +
      '</ul>') +

    step(7, 'Edite los polígonos', '<p>¿Necesita ajustar un polígono ya dibujado? Use:</p>' +
      '<p>' + btn(ICO.edit, 'Editar') + ': Haga clic en el polígono y arrastre los vértices (puntos blancos) para reposicionarlos. También puede arrastrar el punto medio entre dos vértices para crear uno nuevo.</p>') +

    step(8, 'Cree agujeros en los polígonos', '<p>Si dentro de un polígono grande hay un área <strong>sin leucaena</strong> (por ejemplo, un edificio o carretera), use:</p>' +
      '<p>' + btn(ICO.hole, 'Crear agujero', true) + ': Primero haga clic en el polígono objetivo (se resaltará con borde naranja). Luego dibuje el contorno del área interna que <strong>no</strong> es leucaena. Este recorte será excluido del polígono.</p>') +

    step(9, 'Elimine polígonos', '<p>¿Dibujó un polígono por error? Use:</p>' +
      '<p>' + btn(ICO.del, 'Eliminar') + ': Haga clic en el polígono que desea eliminar. Se mostrará una confirmación antes de la eliminación.</p>' +
      '<div class="guide-warning"><strong>Nota:</strong> Solo puede eliminar polígonos que <strong>usted mismo</strong> dibujó.</div>') +

    step(10, 'Use Street View', '<p>¿No está seguro si la vegetación es leucaena? Use:</p>' +
      '<p>' + btn(ICO.sv, 'Street View') + ': Haga clic en el botón (en el panel flotante o en la barra inferior — atajo <strong>Shift+S</strong>) y luego haga clic en cualquier punto del mapa cubierto por la línea azul. Se abrirá una ventana de Google Street View en esa ubicación, permitiéndole confirmar visualmente la especie. Busque: hojas bipinnadas, flores blancas esféricas y vainas.</p>' +
      '<ul>' +
      '<li><strong>Redimensione el panel</strong>: arrastre el divisor entre el mapa y el panel de Street View hacia arriba o abajo (el tamaño se guarda en su navegador).</li>' +
      '<li><strong>Dirección de visión</strong>: aparece un puntito verde en el mapa que muestra su posición y la dirección hacia la que está mirando en el panorama.</li>' +
      '<li><strong>Edición pausada</strong>: mientras Street View está activo, las herramientas de polígonos y puntos quedan temporalmente desactivadas para que pueda hacer clic en las líneas azules de cobertura. Los iconos también se vuelven compactos para liberar espacio.</li>' +
      '</ul>') +

    step(11, 'Desbloquee la celda', '<p>Cuando termine el trabajo en la celda, haga clic en:</p>' +
      '<p>' + btn(ICO.unlock, 'Desbloquear') + ' en la barra inferior. Aparecerá un modal con dos opciones:</p>' +
      '<ul>' +
      '<li>' + btn(ICO.check, 'Finalizado') + ': Seleccione si <strong>todos</strong> los puntos de ocurrencia válidos están cubiertos por polígonos. El sistema verificará automáticamente.</li>' +
      '<li>' + btn('', 'Aún no finalizado') + ': Use si necesita volver después, o no pudo cubrir todos los puntos.</li>' +
      '</ul>') +

    step(12, 'Mensajes (Inbox)', '<p>El icono de <strong>campana</strong> 🔔 en la barra superior muestra sus mensajes. Un número rojo indica mensajes no leídos.</p>' +
      '<ul>' +
      '<li>Puede <strong>enviar mensajes</strong> a los administradores del proyecto (dudas, sugerencias, reportes de problemas)</li>' +
      '<li>Cuando un administrador envíe un mensaje a los colaboradores, recibirá una <strong>notificación en tiempo real</strong></li>' +
      '<li>Si el mensaje permite respuestas, un botón <strong>"Responder"</strong> estará disponible</li>' +
      '</ul>') +

    '<div class="guide-tip"><strong>Consejos útiles:</strong>' +
    '<ul style="margin-top:6px">' +
    '<li>Use el botón ' + btn(ICO.home, 'Inicio') + ' para recentrar en la celda o volver a la vista general.</li>' +
    '<li>Alterne entre <strong>Satélite</strong> y <strong>Mapa</strong> para mejor visualización de las copas.</li>' +
    '<li>Use <strong>Ctrl+Z</strong> para deshacer la última acción (al agregar o eliminar puntos).</li>' +
    '<li>Use el <strong>zoom</strong> para ver detalles de las copas: la leucaena tiene copas redondeadas con tono verde claro.</li>' +
    '<li>Las <strong>coordenadas</strong> (lat, long) se muestran en la barra inferior mientras mueve el mouse sobre el mapa. <strong>Mantenga el botón derecho presionado durante 2 segundos</strong> en cualquier punto del mapa (incluso sobre polígonos o mientras edita una celda) para copiar lat,long al portapapeles.</li>' +
    '<li>La barra inferior izquierda agrupa ahora <strong>Leyenda</strong>, <strong>Satélite/Mapa</strong>, <strong>Etiquetas</strong>, <strong>Idioma</strong> y <strong>Exportar</strong>. Sus menús se abren hacia arriba para que nunca queden cortados por el borde de la pantalla.</li>' +
    '<li>El botón de <strong>usuarios en línea</strong> arriba a la derecha del mapa muestra cuántos colaboradores están mapeando; haga clic para ver la lista.</li>' +
    '<li>Siga su <strong>ranking</strong> en la barra lateral para ver su posición entre los colaboradores.</li>' +
    '<li>Para corregir puntos rápidamente en una celda bloqueada, use <strong>Agregar Puntos</strong> / <strong>Quitar Puntos</strong> en el panel flotante. Cada acción se puede deshacer con <strong>Ctrl+Z</strong>.</li>' +
    '</ul></div>';
  }

  // ── Media content (news links + references) ──

  const MEDIA_LINKS = [
    { title: 'Comissão aprova projeto que prevê a erradicação da leucena no país (Câmara)', url: 'https://www.camara.leg.br/noticias/1250692-comissao-aprova-projeto-que-preve-a-erradicacao-no-pais-da-leucena,-planta-exotica-invasora' },
    { title: 'Leucena: árvore invasora trazida do México que será erradicada de Campo Grande (G1)', url: 'https://g1.globo.com/ms/mato-grosso-do-sul/noticia/2025/06/06/leucena-a-arvore-invasora-trazida-do-mexico-para-alimentar-gado-que-vai-ser-erradicada-de-campo-grande.ghtml' },
    { title: 'Programa de controle e erradicação de Leucena em Salto (Prefeitura Salto)', url: 'https://salto.sp.gov.br/programa-de-controle-e-erradicacao-de-leucena-e-implantado-em-salto/' },
    { title: 'PCJ quer controlar árvores invasoras (Piracicaba)', url: 'https://piracicaba.sp.gov.br/noticias/pcj-quer-controlar-arvores-invasoras/' },
    { title: 'Projeto prevê a erradicação da leucena no país (Câmara)', url: 'https://www.camara.leg.br/noticias/1250689-projeto-preve-a-erradicacao-no-pais-da-leucena-planta-exotica-invasora' },
    { title: 'Itu inicia erradicação de árvore invasora (Itu)', url: 'https://itu.sp.gov.br/itu-inicia-erradicacao-de-arvore-invasora-que-ameaca-a-biodiversidade/' },
    { title: 'Câmara de Sumaré aprova projeto para erradicar árvore invasora (Sumaré)', url: 'https://www.camarasumare.sp.gov.br/noticias/camara-de-sumare-aprova-projeto-para-erradicar-arvore-invasora' },
    { title: 'Leucena: substituição de espécie invasora em Pompeia (Pompeia)', url: 'https://www.pompeia.sp.gov.br/noticia/3183/leucena/' },
    { title: 'Prefeitura cria plano para eliminar árvore exótica e invasora da capital (Campo Grande News)', url: 'https://www.campograndenews.com.br/meio-ambiente/prefeitura-cria-plano-para-eliminar-arvore-exotica-e-invasora-da-capital' }
  ];

  function getMediaLinksHTML() {
    return MEDIA_LINKS.map(function (l) {
      return '<li><a href="' + l.url + '" target="_blank" rel="noopener noreferrer">' + l.title + '</a></li>';
    }).join('');
  }

  function getMediaRefsHTML() {
    var refs = [
      '1976: Efeito de densidades de semeadura e níveis de adubação nitrogenada no estabelecimento de Leucaena leucocephala (Lam) de Wit. VILELA, E.; PEDREIRA, J. V. S.',
      '2021: Variáveis climáticas influenciam a riqueza, composição e distribuição de plantas exóticas invasoras? ALMEIDA, T. S.; ALMEIDA, R. P. S.; FABRICANTE, J. R.',
      '2019: Exotic invasive flora evaluation on different environments and preservation conditions from a caatinga area, Petrolina, PE. ALVES, J. S.; FABRICANTE, J. R.',
      '2006: Terrestrial vascular floras of Brazils Oceanic Archipelagos. In: Ilhas oceânicas brasileiras - da pesquisa ao manejo. ALVES, R. J. V.',
      '2020: Invasão biológica no Parque Nacional Serra de Itabaiana, Sergipe, Brasil. ARAÚJO, K. C. T. de; FABRICANTE, J. R.',
      '2021: Invasão biológica na Área de Proteção Ambiental Morro do Urubu, Aracaju, Sergipe, Brasil. ARAÚJO, K.; CRUZ, A. B. S.; FABRICANTE, J. R.',
      '2012: Avaliação do potencial invasivo de espécies não-nativas utilizadas em plantio de restauração de matas ciliares. ASSIS, G.B.',
      '2010: Análisis de riesgo y propuesta de categorizacíon de especies introducidas para Colombia. BAPTISTE, M. P.; CASTAÑO, N.; LÓPEZ, D. C.; GUTIÉRREZ, F. P.; GIL, D. L.; LASSO, C. A.',
      '2010: Plantas invasoras em Roraima. In: Roraima - homem, ambiente e ecologia. BARBOSA, J. B. F.',
      '2012: Invasão biológica na Mata Atlântica como resultado do processo histórico de ocupação no Morro das Andorinhas, Niterói (RJ). BARROS, A. A. M.; MACHADO, D. N. S.',
      '2001: Problem plants of South Africa. BROMILOW, C.',
      '2014: Exóticas invasoras nas rodovias BR 277, PR 508, PR 407, Paraná, Brasil. CARVALHO J.; FERREIRA, A. M.; BELÃO, M.; BOÇON, R.',
      '2006: Invasion of alien plants in the caatinga biome. CAVALCANTE, A.; MAJOR, I.',
      '2011: Plano de manejo da Área de Proteção Ambiental Praia Mole. CEPEMAR SERVIÇOS DE CONSULTORIA EM MEIO AMBIENTE',
      '2007: Plano de manejo do Parque Estadual Paulo César Vinha. CEPEMAR SERVIÇOS DE CONSULTORIA EM MEIO AMBIENTE',
      '2007: Plano de manejo da Área de Proteção Ambiental de Setiba. CEPEMAR SERVIÇOS DE CONSULTORIA EM MEIO AMBIENTE LTDA',
      '2020: Espécies vegetais nos quintais do entorno do Parque Estadual Sumaúma: invasões biológicas e a conservação da biodiversidade. CRUZ, I. A.; MAGALHÃES, L. C. S.; SILVA-FORSBERG M. C.',
      '1999: Introdução e seleção de espécies arbóreas forrageiras exóticas na região semi-árida do estado de Sergipe. DRUMOND, M. A.; FILHO, O. M. de C.; OLIVEIRA, V. R. de.',
      '1942: Indigene versus alien in the development of arid Hawaiian vegetation. EGLER, F. E.',
      '2005: Recuperação ambiental e contaminação biológica: aspectos ecológicos e legais. ESPÍNDOLA, M. B.; BECHARA, F. C.; BAZZO, M. S.; REIS, A.',
      '2018: Plano de manejo da Unidade de Conservação Monumento Natural Estadual Lapa Nova de Vazante, MG. ESPÍRITO SANTO, I. F.; SANTOS, C. F. S.; FREITAS, J. R. S. R.; et al.',
      '2012: Exotic and invasive plants of the caatingas of the São Francisco river. FABRICANTE, J. A.; SIQUEIRA-FILHO, J. A.',
      '2021: Invasive alien plants in Sergipe, northeastern Brazil. FABRICANTE, J. R.; ARAÚJO, K. C. T.; ALMEIDA, T. S.; SANTOS, J. P. B.; REIS, D. O.',
      '2021: Invasão biológica em sítios de restinga no nordeste brasileiro. FABRICANTE, J. R.; CRUZ, A. B. S.; REIS, F. M.; ALMEIDA, T. S.',
      '2015: Non-native and invasive alien plants on fluvial islands in the São Francisco River, northeastern Brazil. FABRICANTE, J. R.; ZILLER, S. R.; ARAÚJO, K. C. T.; FURTADO, M. D. G.; BASSO, F. A.',
      '2015: Plano de manejo da Área de Proteção Ambiental do Planalto Central. GEO LÓGICA CONSULTORIA AMBIENTAL',
      '2016: Plano de manejo da Floresta Nacional de Carajás. GONÇALVES, A. R.; FERNANDES, C. H.; MARTINS, F. D.; et al.',
      '2018: Plano de manejo da Estação Ecológica de Marília. GOVERNO DO ESTADO DE SÃO PAULO',
      '2001: Alien weeds and invasive plants - A complete guide to declared weeds and invaders in South Africa. HENDERSON, L.',
      '1995: Protocols for plant introductions with particular reference to forestry. HUGHES, C. E.',
      '2008: Análises de risco - Instituto Hórus, Brasil. INSTITUTO HÓRUS DE DESENVOLVIMENTO E CONSERVAÇÃO AMBIENTAL',
      '2014: Remanescentes naturais da Fazenda Santa Carlota, Cajuru - SP. IVANAUSKAS, N. M.; BERTANI, D. F.; MATTOS, I. F. A.; KANASHIRO, M. M.; FRANCO, G. A. D. C.; CORDEIRO, I.; BERNACCI, L. C.; MEIRA NETO, J. A. A.',
      '2017: Diagnóstico e propostas de manejo da vegetação da Estação Ecológica de Marília, SP. IVANAUSKAS, N. M.; FRANCO, G. A. D. C.; DURIGAN, G.; MATTOS, I. F. A.; TONIATO, M. T. Z.; KANASHIRO, M. M.; PILON, N. A. L.; UDULUTSCH, R. G.',
      '2006: Invasive alien species (IAS): concerns and status in the Philippines. JOSHI, R. C.',
      '2009: Las especies invasoras: un reto para la restauración ecológica. LEÓN, O. A. RÍOS, O. V.',
      '2013: Plano de manejo da Floresta Nacional de Goytacazes. LORENSI, C. J.; DE OLIVEIRA, L. W. D. R.; MACHADO, J. A.; et al.',
      '2003: Árvores exóticas no Brasil: madeireiras, ornamentais e aromáticas. LORENZI, H.; SOUZA, H. M.; TORRES, M. A. V.; BACHER, L. B.',
      '2020: Exotic plants in a rocky outcrop area in the municipality of Niterói, Rio de Janeiro state, Brazil. MACHADO, D. N. S.; BARROS, A. A. M.; RIBAS, L. A.',
      '2022: Desafio ambiental: invasão biológica da leucena leucocephala na Ilha dos Franceses, em Itapemirim -ES. MACHADO, P. P.; CONTARINI, L. C.; ROCHA, L. S.; JUNIOR, J. L. L. F.; MILANEZE, L. A.; SILVA, M. A. P.; RABELLO, H.',
      '2015: Espécies exóticas na comunidade vegetal do Parque Estadual Sumaúma. MAGALHÃES, L. C. S',
      '2012: Plano de manejo da Reserva de Desenvolvimento Sustentável Concha D\'Ostra. MAKOTO MEIO AMBIENTE SUSTENTABILIDADE LTDA.',
      '2001: Human dimensions of invasive alien species in Sri Lanka. MARAMBE, B.; BAMBARADENIYA, C.; KUMARA, D. K. P.; PALLEWATTA, N.',
      '2004: Invasive alien species in Japan: the status quo and the new regulation. MITO, T.; UESUGI, T.',
      '2006: Espécies vegetais exóticas invasoras em florestas no Rio Grande do Sul. MONDIN, C. A.',
      '2002: Weeds of pastures and natural areas of Hawaii and their management. MOTOOKA, P.; CASTRO, L.; NELSON, D.; NAGAI, G.; CHING, L.',
      '2016: Plano de manejo da Estação Ecológica de Corumbá. MOURA, C. J. R.; BUSATO, L. C.; GAMA, M. J. E. C.; et al.',
      '2019: Mapeamento de espécies invasoras em três unidades de conservação no Espírito Santo, Brasil. NUNES, S. T.; COSTALONGA, S.; PINTO, F. P.',
      '2001: Informe sobre las especies exóticas en Venezuela. OJASTI, J.; JIMÉNEZ, E. G.; OTAHOLA, E. S.; ROMÁN, L. B. G.',
      '2015: Invasão biológica vegetal de espécies exóticas no Parque Municipal do Mindu na cidade de Manaus - AM. OLIVEIRA, R. A.',
      '2015: Lista nacional de plantas invasoras en Cuba - 2015. OVIEDO PRIETO, R.; GONZÁLEZ-OLIVA, L.',
      '1999: PIER Database. PIER',
      '2009: Plano de manejo do Parque Nacional da Chapada dos Guimarães. PIRES, F. A. O.; MOTA, L. C.; BARCELLOS, E. M. B.; et al.',
      '2001: Subsídios para a elaboração do Plano de Manejo do Horto Florestal do Litoral Norte. PROGRAMA RS RURAL',
      '2006: Manual de identificación y manejo de malezas en las islas de Galápagos. RENTERÍA, J. L.; ATKINSON, R.; GUERRERO, A. M.; MADER, J.',
      '1999: Commercial forestry and agroforestry as sources of invasive alien trees and shrubs. RICHARDSON, D. M.',
      '2021: Plano de manejo da Área de Relevante Interesse Ecológico Mata de Santa Genebra. SANTAROSA, P. L.; DE SOUZA, C. F.; DA SILVA GABRIEL, C. A. J.; et al.',
      '2016: Plano de manejo da Área de Relevante Interesse Ecológico Floresta da Cicuta. SARDELLA, F. F.; NAZARETH, V. M.; ALVES, S. L.; et al.',
      '2022: Invasão biológica na vegetação de restinga do sítio aeroportuário de Vitória, Espírito Santo, Brasil. SEKI, M. S.; MUZZOLON-JÚNIOR, R.; CAPUCHO, G.; VIEIRA, R. S.',
      '2023: Plano de trabalho: avaliação do impacto das invasões biológicas no Monumento Natural (MONA) Pico do Ibituruna. SETE SOLUÇÕES E TECNOLOGIA AMBIENTAL LTDA.',
      '2023: Plano de trabalho: avaliação do impacto das invasões biológicas no Monumento Natural (MONA) Rio Piranga. SETE SOLUÇÕES E TECNOLOGIA AMBIENTAL LTDA.',
      '2023: Plano de trabalho: avaliação do impacto das invasões biológicas no Parque Estadual de Sete Salões (PESS). SETE SOLUÇÕES E TECNOLOGIA AMBIENTAL LTDA.',
      '2023: Plano de trabalho: avaliação do impacto das invasões biológicas no Parque Estadual do Rio Doce (PERD). SETE SOLUÇÕES E TECNOLOGIA AMBIENTAL LTDA.',
      '2018: Flora exótica invasora dos ecossistemas de Sergipe. SILVA, F. O.',
      '2002: Monitoramento de áreas restauradas no interior do estado de São Paulo, Brasil. SIQUEIRA, L. P.',
      '1985: Impact of alien plants on Hawaii\'s native biota. SMITH, C.',
      '1992: Fire and alien plants in Hawai: research and management implications for native ecosystems. SMITH, C. W.; TUNISON, J. T.',
      '2002: Análise da colonização vegetal espontânea em ambientes modificados por medidas físicas na recuperação de áreas degradadas. TREVISOL, R. G.; NEVES, L. G.; SILVA, R. T.; VALCARCEL, R.',
      '2021: Assessment of non-native plants. UNIVERSITY OF FLORIDA',
      '2008: Prejuízos causados pelas espécies exóticas invasoras na Floresta Nacional de Pacotuba. XAVIER, T. M. T.; MORENO, M. R.',
      '2025: Widespread negative effects of Leucaena leucocephala (white-popinac) invasion on regenerating areas of the Atlantic Forest. ZARDETTO, J.; SIMIONI, W.; SIQUEIRA, T.',
      '2001: Viewing invasive species removal in a whole-ecosystem context. ZAVALETA, E.; HOBBS, R. J.; MOONEY, H. A.',
      '2011: An overview of invasive plants in Brazil. ZENNI, R. D.; ZILLER, S. R.',
      '20xx: Subsídios para o controle de Leucaena leucocephala, espécie exótica invasora, na Ilha de Fernando de Noronha. Thayná Jeremias Mello. <a href="https://www.gov.br/icmbio/pt-br/assuntos/pesquisa/projetos-apoiados/Subsdios_para_o_controle_de_Leucaena_leucocephala_espcie_extica_invasora_na_Ilha_de_Fernando_de_Noronha.pdf" target="_blank" rel="noopener noreferrer">PDF</a>',
      '2022: Uma proposta de erradicação da espécie exótica invasora denominada Leucena em uma área do município de Itapira-SP e o favorecimento da biodiversidade local. Anderson Martelli. <a href="https://www.periodicos.unimontes.br/index.php/verdegrande/article/view/5075/5865" target="_blank" rel="noopener noreferrer">Link</a>'
    ];
    return '<div class="guide-refs-list">' + refs.map(function (r) { return '<div class="guide-ref-item">' + r + '</div>'; }).join('') + '</div>';
  }

  function getMediaContentPT() {
    var newsTitle = T['guide.mediaNews'].pt;
    var refsTitle = T['guide.mediaRefs'].pt;
    return '<h2>Mídia</h2><h3>' + newsTitle + '</h3><ul class="guide-media-links">' + getMediaLinksHTML() + '</ul><h3>' + refsTitle + '</h3><p>Referências: <a href="https://bd.institutohorus.org.br/especies/72" target="_blank" rel="noopener noreferrer">Base de Dados Instituto Hórus: <em>Leucaena leucocephala</em></a></p>' + getMediaRefsHTML();
  }

  function getMediaContentEN() {
    var newsTitle = T['guide.mediaNews'].en;
    var refsTitle = T['guide.mediaRefs'].en;
    return '<h2>Media</h2><h3>' + newsTitle + '</h3><ul class="guide-media-links">' + getMediaLinksHTML() + '</ul><h3>' + refsTitle + '</h3><p>References: <a href="https://bd.institutohorus.org.br/especies/72" target="_blank" rel="noopener noreferrer">Instituto Hórus Database: <em>Leucaena leucocephala</em></a></p>' + getMediaRefsHTML();
  }

  function getMediaContentES() {
    var newsTitleES = T['guide.mediaNews'].es;
    var refsTitle = T['guide.mediaRefs'].es;
    return '<h2>Medios</h2><h3>' + newsTitleES + '</h3><ul class="guide-media-links">' + getMediaLinksHTML() + '</ul><h3>' + refsTitle + '</h3><p>Referencias: <a href="https://bd.institutohorus.org.br/especies/72" target="_blank" rel="noopener noreferrer">Base de Datos Instituto Hórus: <em>Leucaena leucocephala</em></a></p>' + getMediaRefsHTML();
  }

  // ── Docs content per language ──

  function getDocsPT(month, year) {
    return `<h2>Documentação</h2>
<p><strong>Estamos construindo um trabalho coletivo</strong> que integra <strong>IA</strong>, <strong>sensoriamento remoto</strong> e <strong>mapeamento colaborativo</strong> para mapear <em>Leucaena leucocephala</em> e estimar a biomassa associada.</p>
<p>A iniciativa está vinculada à pesquisa desenvolvida na <strong>ESALQ/USP</strong>, sob orientação do <strong>Prof. Dr. Matheus Pinheiro Ferreira</strong>, com financiamento da <strong>FAPESP</strong> e vinculada ao projeto <em>“Tecnologia LiDAR para Monitoramento Florestal em São Paulo: Apoio a Políticas Públicas de Mitigação das Mudanças Climáticas”</em> (processo nº <strong>24/15211-1</strong>) e ao <strong>CCARBON/USP</strong> (Center for Carbon Research in Tropical Agriculture).</p>
<p>Atualmente, nossos esforços estão concentrados no estado de <strong>São Paulo</strong>, onde estamos estruturando a base de dados e os métodos. Ao mesmo tempo, a plataforma está sendo desenvolvida de forma <strong>aberta</strong> e <strong>escalável</strong>, permitindo sua aplicação em outras regiões e contextos no futuro.</p>
<p>Se você se interessa por espécies invasoras, geotecnologias ou carbono, vale muito a pena dar uma olhada em <a href="https://leucaena.earth" target="_blank" rel="noopener noreferrer">leucaena.earth</a>.</p>

<h3>Título do Projeto</h3><p><em>Revelando a distribuição espacial e a biomassa aérea de <strong>Leucaena leucocephala</strong> no Estado de São Paulo usando sensoriamento remoto e inteligência artificial</em></p><h3>Pesquisador</h3><p>Matheus Siqueira Barros</p><h3>Orientador</h3><p>Prof. Dr. Matheus Pinheiro Ferreira</p><h3>Descrição do Projeto</h3><p>Esta pesquisa investiga a distribuição espacial e a biomassa aérea da espécie invasora <em>Leucaena leucocephala</em> em todo o estado de São Paulo, Brasil. O projeto combina imagens ópticas de altíssima resolução espacial (25 cm de GSD) e dados LiDAR com técnicas de inteligência artificial para detectar áreas dominadas por essa espécie e estimar sua biomassa.</p><p>O projeto desenvolve métodos de aprendizado profundo, especialmente redes neurais convolucionais (CNNs), para realizar a fusão de dados LiDAR e ópticos e mapear áreas dominadas por <em>Leucaena</em> em escala estadual.</p><h3>Objetivo da Plataforma</h3><p>Esta plataforma foi desenvolvida para apoiar a pesquisa permitindo:</p><ul><li>Mapeamento colaborativo de manchas de <em>Leucaena leucocephala</em></li><li>Digitalização de polígonos da copa por colaboradores</li><li>Validação entre pontos e polígonos mapeados</li><li>Rastreamento das contribuições de cada participante</li><li>Exportação dos dados mapeados para análises posteriores</li></ul><h3>Equipe do projeto</h3><p>Judith Zuleika Bertolucci Alves<br>Rafael Perin Menassi</p><h3>Contato</h3><p>Matheus Siqueira Barros<br><a href="mailto:ms.barros@usp.br">ms.barros@usp.br</a></p><h3>Local</h3><p>Piracicaba, São Paulo, Brasil<br>${month} de ${year}</p>

<div class="docs-logos">
  <div class="docs-logos-section">
    <div class="docs-logos-title">Financiamento</div>
    <div class="docs-logos-grid">
      <a class="docs-logo-card docs-logo-img" href="https://fapesp.br/" target="_blank" rel="noopener noreferrer"><img src="/img/sponsors/fapesp.png" alt="FAPESP"></a>
    </div>
  </div>
  <div class="docs-logos-section">
    <div class="docs-logos-title">Realização</div>
    <div class="docs-logos-grid">
      <a class="docs-logo-card docs-logo-img" href="http://esalq.usp.br/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/esalq-usp.jpg" alt="ESALQ/USP"></a>
      <a class="docs-logo-card docs-logo-img" href="https://ccarbon.usp.br/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/ccarbon.jpg" alt="CCARBON/USP"></a>
    </div>
  </div>
  <div class="docs-logos-section">
    <div class="docs-logos-title">Parceiros</div>
    <div class="docs-logos-grid">
      <a class="docs-logo-card docs-logo-img" href="https://www.igc.sp.gov.br/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/IGC.jpg" alt="IGC"></a>
      <a class="docs-logo-card docs-logo-img" href="https://www.instagram.com/florestal_brasil/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/florestal-brasil.jpg" alt="Florestal Brasil"></a>
      <a class="docs-logo-card docs-logo-img" href="https://www.instagram.com/identplantas/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/identplantas.png" alt="Identplantas"></a>
      <a class="docs-logo-card docs-logo-img" href="https://www.cepegeo.ufscar.br/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/cepe-geo.jpg" alt="CePE-Geo"></a>
    </div>
  </div>
</div>`;
  }

  function getDocsEN(month, year) {
    return `<h2>Documentation</h2>
<p><strong>We are building a collective effort</strong> integrating <strong>AI</strong>, <strong>remote sensing</strong>, and <strong>collaborative mapping</strong> to map <em>Leucaena leucocephala</em> and estimate associated biomass.</p>
<p>This initiative is linked to research at <strong>ESALQ/USP</strong>, supervised by <strong>Prof. Dr. Matheus Pinheiro Ferreira</strong>, funded by <strong>FAPESP</strong> and connected to the project <em>“LiDAR Technology for Forest Monitoring in São Paulo: Support for Public Policies to Mitigate Climate Change”</em> (grant process no. <strong>24/15211-1</strong>) and to <strong>CCARBON/USP</strong> (Center for Carbon Research in Tropical Agriculture).</p>
<p>Our current efforts focus on the state of <strong>São Paulo</strong>, where we are structuring the database and methods. At the same time, the platform is being developed in an <strong>open</strong> and <strong>scalable</strong> way, allowing future application in other regions and contexts.</p>
<p>If you are interested in invasive species, geotechnologies, or carbon, take a look at <a href="https://leucaena.earth" target="_blank" rel="noopener noreferrer">leucaena.earth</a>.</p>

<h3>Project Title</h3><p><em>Revealing the spatial distribution and aboveground biomass of <strong>Leucaena leucocephala</strong> in the State of São Paulo using remote sensing and artificial intelligence</em></p><h3>Researcher</h3><p>Matheus Siqueira Barros</p><h3>Advisor</h3><p>Prof. Dr. Matheus Pinheiro Ferreira</p><h3>Project Description</h3><p>This research investigates the spatial distribution and aboveground biomass of the invasive species <em>Leucaena leucocephala</em> across the state of São Paulo, Brazil. The project combines very high spatial resolution optical imagery (25 cm GSD) and LiDAR data with artificial intelligence techniques to detect areas dominated by this species and estimate its biomass.</p><p>The project develops deep learning methods, especially convolutional neural networks (CNNs), to fuse LiDAR and optical data and map <em>Leucaena</em>-dominated areas at the state scale.</p><h3>Platform Objective</h3><p>This platform was developed to support the research by enabling:</p><ul><li>Collaborative mapping of <em>Leucaena leucocephala</em> patches</li><li>Canopy polygon digitization by contributors</li><li>Validation between mapped points and polygons</li><li>Tracking of each participant's contributions</li><li>Export of mapped data for further analysis</li></ul><h3>Project team</h3><p>Judith Zuleika Bertolucci Alves<br>Rafael Perin Menassi</p><h3>Contact</h3><p>Matheus Siqueira Barros<br><a href="mailto:ms.barros@usp.br">ms.barros@usp.br</a></p><h3>Location</h3><p>Piracicaba, São Paulo, Brazil<br>${month} ${year}</p>

<div class="docs-logos">
  <div class="docs-logos-section">
    <div class="docs-logos-title">Funding</div>
    <div class="docs-logos-grid">
      <a class="docs-logo-card docs-logo-img" href="https://fapesp.br/" target="_blank" rel="noopener noreferrer"><img src="/img/sponsors/fapesp.png" alt="FAPESP"></a>
    </div>
  </div>
  <div class="docs-logos-section">
    <div class="docs-logos-title">Host institutions</div>
    <div class="docs-logos-grid">
      <a class="docs-logo-card docs-logo-img" href="http://esalq.usp.br/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/esalq-usp.jpg" alt="ESALQ/USP"></a>
      <a class="docs-logo-card docs-logo-img" href="https://ccarbon.usp.br/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/ccarbon.jpg" alt="CCARBON/USP"></a>
    </div>
  </div>
  <div class="docs-logos-section">
    <div class="docs-logos-title">Partners</div>
    <div class="docs-logos-grid">
      <a class="docs-logo-card docs-logo-img" href="https://www.igc.sp.gov.br/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/IGC.jpg" alt="IGC"></a>
      <a class="docs-logo-card docs-logo-img" href="https://www.instagram.com/florestal_brasil/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/florestal-brasil.jpg" alt="Florestal Brasil"></a>
      <a class="docs-logo-card docs-logo-img" href="https://www.instagram.com/identplantas/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/identplantas.png" alt="Identplantas"></a>
      <a class="docs-logo-card docs-logo-img" href="https://www.cepegeo.ufscar.br/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/cepe-geo.jpg" alt="CePE-Geo"></a>
    </div>
  </div>
</div>`;
  }

  function getDocsES(month, year) {
    return `<h2>Documentación</h2>
<p><strong>Estamos construyendo un esfuerzo colectivo</strong> que integra <strong>IA</strong>, <strong>teledetección</strong> y <strong>mapeo colaborativo</strong> para mapear <em>Leucaena leucocephala</em> y estimar la biomasa asociada.</p>
<p>La iniciativa está vinculada a la investigación desarrollada en <strong>ESALQ/USP</strong>, bajo la dirección del <strong>Prof. Dr. Matheus Pinheiro Ferreira</strong>, con financiación de <strong>FAPESP</strong> y vinculada al proyecto <em>“Tecnología LiDAR para el Monitoreo Forestal en São Paulo: Apoyo a Políticas Públicas de Mitigación del Cambio Climático”</em> (proceso nº <strong>24/15211-1</strong>) y al <strong>CCARBON/USP</strong> (Center for Carbon Research in Tropical Agriculture).</p>
<p>Actualmente, nuestros esfuerzos se concentran en el estado de <strong>São Paulo</strong>, donde estamos estructurando la base de datos y los métodos. Al mismo tiempo, la plataforma se desarrolla de forma <strong>abierta</strong> y <strong>escalable</strong>, permitiendo su aplicación en otras regiones y contextos en el futuro.</p>
<p>Si te interesan las especies invasoras, las geotecnologías o el carbono, vale la pena visitar <a href="https://leucaena.earth" target="_blank" rel="noopener noreferrer">leucaena.earth</a>.</p>

<h3>Título del Proyecto</h3><p><em>Revelando la distribución espacial y la biomasa aérea de <strong>Leucaena leucocephala</strong> en el Estado de São Paulo usando teledetección e inteligencia artificial</em></p><h3>Investigador</h3><p>Matheus Siqueira Barros</p><h3>Director</h3><p>Prof. Dr. Matheus Pinheiro Ferreira</p><h3>Descripción del Proyecto</h3><p>Esta investigación estudia la distribución espacial y la biomasa aérea de la especie invasora <em>Leucaena leucocephala</em> en todo el estado de São Paulo, Brasil. El proyecto combina imágenes ópticas de muy alta resolución espacial (25 cm de GSD) y datos LiDAR con técnicas de inteligencia artificial para detectar áreas dominadas por esta especie y estimar su biomasa.</p><p>El proyecto desarrolla métodos de aprendizaje profundo, especialmente redes neuronales convolucionales (CNNs), para fusionar datos LiDAR y ópticos y mapear áreas dominadas por <em>Leucaena</em> a escala estatal.</p><h3>Objetivo de la Plataforma</h3><p>Esta plataforma fue desarrollada para apoyar la investigación permitiendo:</p><ul><li>Mapeo colaborativo de manchas de <em>Leucaena leucocephala</em></li><li>Digitalización de polígonos de copa por colaboradores</li><li>Validación entre puntos y polígonos mapeados</li><li>Seguimiento de las contribuciones de cada participante</li><li>Exportación de los datos mapeados para análisis posteriores</li></ul><h3>Equipo del proyecto</h3><p>Judith Zuleika Bertolucci Alves<br>Rafael Perin Menassi</p><h3>Contacto</h3><p>Matheus Siqueira Barros<br><a href="mailto:ms.barros@usp.br">ms.barros@usp.br</a></p><h3>Ubicación</h3><p>Piracicaba, São Paulo, Brasil<br>${month} de ${year}</p>

<div class="docs-logos">
  <div class="docs-logos-section">
    <div class="docs-logos-title">Financiación</div>
    <div class="docs-logos-grid">
      <a class="docs-logo-card docs-logo-img" href="https://fapesp.br/" target="_blank" rel="noopener noreferrer"><img src="/img/sponsors/fapesp.png" alt="FAPESP"></a>
    </div>
  </div>
  <div class="docs-logos-section">
    <div class="docs-logos-title">Realización</div>
    <div class="docs-logos-grid">
      <a class="docs-logo-card docs-logo-img" href="http://esalq.usp.br/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/esalq-usp.jpg" alt="ESALQ/USP"></a>
      <a class="docs-logo-card docs-logo-img" href="https://ccarbon.usp.br/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/ccarbon.jpg" alt="CCARBON/USP"></a>
    </div>
  </div>
  <div class="docs-logos-section">
    <div class="docs-logos-title">Socios</div>
    <div class="docs-logos-grid">
      <a class="docs-logo-card docs-logo-img" href="https://www.igc.sp.gov.br/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/IGC.jpg" alt="IGC"></a>
      <a class="docs-logo-card docs-logo-img" href="https://www.instagram.com/florestal_brasil/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/florestal-brasil.jpg" alt="Florestal Brasil"></a>
      <a class="docs-logo-card docs-logo-img" href="https://www.instagram.com/identplantas/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/identplantas.png" alt="Identplantas"></a>
      <a class="docs-logo-card docs-logo-img" href="https://www.cepegeo.ufscar.br/" target="_blank" rel="noopener noreferrer"><img src="/img/partners/cepe-geo.jpg" alt="CePE-Geo"></a>
    </div>
  </div>
</div>`;
  }

  // ── Collaborate content ──

  function getCollaborateContentPT() {
    return `<h2>Seja Colaborador</h2>
<p>Você pode contribuir com o mapeamento de <em>Leucaena leucocephala</em> no estado de São Paulo. Veja como:</p>
<h3>1. Crie sua conta</h3>
<p>Clique em <strong>"Entrar"</strong> no canto superior direito. Você pode se cadastrar com sua <strong>conta Google</strong> (mais rápido) ou com <strong>nome de usuário e senha</strong>. Se optar por e-mail/senha, um e-mail de verificação será enviado.</p>
<h3>2. Comece a mapear!</h3>
<p>Selecione uma célula do grid, clique em <strong>"Bloquear e Editar"</strong> e comece a desenhar polígonos de leucena usando as ferramentas de edição.</p>
<h3>Requisitos</h3>
<ul>
<li>Navegador atualizado (Chrome, Firefox, Edge)</li>
<li>Conexão com internet</li>
<li>Disposição para contribuir com ciência cidadã!</li>
</ul>`;
  }

  function getCollaborateContentEN() {
    return `<h2>Become a Collaborator</h2>
<p>You can contribute to the mapping of <em>Leucaena leucocephala</em> in the state of São Paulo. Here's how:</p>
<h3>1. Create your account</h3>
<p>Click <strong>"Sign In"</strong> in the upper right corner. You can register with your <strong>Google account</strong> (fastest) or with a <strong>username and password</strong>. If you choose email/password, a verification email will be sent.</p>
<h3>2. Start mapping!</h3>
<p>Select a grid cell, click <strong>"Lock & Edit"</strong> and start drawing leucaena polygons using the editing tools.</p>
<h3>Requirements</h3>
<ul>
<li>Updated browser (Chrome, Firefox, Edge)</li>
<li>Internet connection</li>
<li>Willingness to contribute to citizen science!</li>
</ul>`;
  }

  function getCollaborateContentES() {
    return `<h2>Sea Colaborador</h2>
<p>Puede contribuir con el mapeo de <em>Leucaena leucocephala</em> en el estado de São Paulo. Así es como:</p>
<h3>1. Cree su cuenta</h3>
<p>Haga clic en <strong>"Iniciar Sesión"</strong> en la esquina superior derecha. Puede registrarse con su <strong>cuenta de Google</strong> (más rápido) o con <strong>nombre de usuario y contraseña</strong>. Si elige correo/contraseña, se enviará un correo de verificación.</p>
<h3>2. ¡Empiece a mapear!</h3>
<p>Seleccione una celda del grid, haga clic en <strong>"Bloquear y Editar"</strong> y comience a dibujar polígonos de leucena usando las herramientas de edición.</p>
<h3>Requisitos</h3>
<ul>
<li>Navegador actualizado (Chrome, Firefox, Edge)</li>
<li>Conexión a internet</li>
<li>¡Disposición para contribuir con ciencia ciudadana!</li>
</ul>`;
  }

  // ── About content ──

  function makeAboutCard(initials, name, desc) {
    return `<div class="about-card"><div class="about-card-thumb">${initials}</div><div class="about-card-info"><div class="about-card-name">${name}</div><div class="about-card-desc">${desc}</div></div></div>`;
  }

  function getAboutContentPT() {
    return `<h2>Quem Somos</h2>
<div class="about-section-title">Idealizadores</div>
<div class="about-cards">
${makeAboutCard('MF', 'Dr. Matheus Pinheiro Ferreira', 'Supervisor do projeto (ESALQ/USP). Especialista em sensoriamento remoto e geotecnologias aplicadas ao monitoramento ambiental.')}
${makeAboutCard('MB', 'Matheus Siqueira Barros', 'Doutorando (ESALQ/USP). Responsável pelo desenvolvimento da plataforma e pela pesquisa sobre mapeamento e biomassa de <em>Leucaena leucocephala</em> usando sensoriamento remoto e inteligência artificial.')}
</div>
<div class="about-section-title">Colaboradores</div>
<div class="about-cards">
${makeAboutCard('JA', 'Judith Zuleika Bertolucci Alves', 'Colaboradora no mapeamento de manchas de leucena.')}
${makeAboutCard('RM', 'Rafael Perin Menassi', 'Colaborador no mapeamento de manchas de leucena.')}
</div>`;
  }

  function getAboutContentEN() {
    return `<h2>About Us</h2>
<div class="about-section-title">Project Leaders</div>
<div class="about-cards">
${makeAboutCard('MF', 'Dr. Matheus Pinheiro Ferreira', 'Project supervisor (ESALQ/USP). Specialist in remote sensing and geotechnologies applied to environmental monitoring.')}
${makeAboutCard('MB', 'Matheus Siqueira Barros', 'PhD candidate (ESALQ/USP). Responsible for the platform development and research on mapping and biomass of <em>Leucaena leucocephala</em> using remote sensing and artificial intelligence.')}
</div>
<div class="about-section-title">Collaborators</div>
<div class="about-cards">
${makeAboutCard('JA', 'Judith Zuleika Bertolucci Alves', 'Collaborator in leucaena patch mapping.')}
${makeAboutCard('RM', 'Rafael Perin Menassi', 'Collaborator in leucaena patch mapping.')}
</div>`;
  }

  function getAboutContentES() {
    return `<h2>Quiénes Somos</h2>
<div class="about-section-title">Creadores</div>
<div class="about-cards">
${makeAboutCard('MF', 'Dr. Matheus Pinheiro Ferreira', 'Supervisor del proyecto (ESALQ/USP). Especialista en teledetección y geotecnologías aplicadas al monitoreo ambiental.')}
${makeAboutCard('MB', 'Matheus Siqueira Barros', 'Doctorando (ESALQ/USP). Responsable del desarrollo de la plataforma y de la investigación sobre mapeo y biomasa de <em>Leucaena leucocephala</em> usando teledetección e inteligencia artificial.')}
</div>
<div class="about-section-title">Colaboradores</div>
<div class="about-cards">
${makeAboutCard('JA', 'Judith Zuleika Bertolucci Alves', 'Colaboradora en el mapeo de manchas de leucaena.')}
${makeAboutCard('RM', 'Rafael Perin Menassi', 'Colaborador en el mapeo de manchas de leucaena.')}
</div>`;
  }

  return { t, tHtml, getLang, setLang, translatePage };
})();
