import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AuditAction, FieldType } from "@/schemas/record.schema";

export type Language = "pt-BR" | "en";
export type Theme = "dark" | "light";

const LANGUAGE_KEY = "ucrud_language";
const THEME_KEY = "ucrud_theme";

export interface Translations {
  common: {
    save: string;
    saving: string;
    saveChanges: string;
    cancel: string;
    delete: string;
    edit: string;
    refresh: string;
    clear: string;
    clearSearch: string;
    tryAgain: string;
    close: string;
    closeDialog: string;
    loading: string;
    or: string;
    none: string;
    required: string;
    fieldTypeLabels: Record<FieldType, string>;
  };
  sidebar: {
    navLabel: string;
    brand: string;
    dashboard: string;
    expand: string;
    collapse: string;
    closeMenu: string;
    searchPlaceholder: string;
    searchAria: string;
    clearSearchAria: string;
    coreHeading: string;
    coreEmpty: string;
    coreProtectedTitle: string;
    coreProtectedSr: string;
    dynamicHeading: string;
    dynamicEmpty: string;
    dynamicNoResults: string;
    noResults: string;
    newModule: string;
    createNewModuleAria: string;
    deleteModuleAria: (name: string) => string;
    systemHeading: string;
    guide: string;
    audit: string;
    settings: string;
    account: string;
    logout: string;
    switchToLight: string;
    switchToDark: string;
    switchLanguageAria: string;
  };
  header: {
    openMenuAria: string;
    dashboardTitle: string;
    guideTitle: string;
    auditTitle: string;
    settingsTitle: string;
    accountTitle: string;
    coreBadge: string;
    dynamicBadge: string;
    recordCount: (count: number) => string;
    newRecord: string;
    newShort: string;
  };
  dashboard: {
    subtitle: string;
    addWidget: string;
    restoreDefault: string;
    addWidgetTitle: string;
    editWidgetTitle: string;
    modalDescription: string;
    fieldTitle: string;
    fieldTitlePlaceholder: string;
    fieldModule: string;
    fieldType: string;
    fieldGroupBy: string;
    noGroupFields: string;
    types: {
      number: string;
      bar: string;
      donut: string;
    };
    defaultTitles: {
      totalClientes: string;
      totalPedidos: string;
      resumoClientes: string;
      resumoPedidos: string;
    };
    activeRecords: string;
    total: string;
    emptyRecords: string;
    moduleMissing: string;
    emptyWidgetsTitle: string;
    emptyWidgetsDescription: string;
    uncategorized: string;
    others: string;
    groupedBy: (label: string) => string;
    validationTitleRequired: string;
    validationModuleRequired: string;
    validationGroupRequired: string;
    createWidget: string;
    saveWidget: string;
    editWidgetAria: (title: string) => string;
    deleteWidgetAria: (title: string) => string;
  };
  table: {
    searchPlaceholder: (moduleName: string) => string;
    searchAria: (moduleName: string) => string;
    loadingRecords: (moduleName: string) => string;
    loadErrorTitle: string;
    emptyTitle: (moduleName: string) => string;
    emptyDescription: string;
    noResultsTitle: (query: string) => string;
    inThisPage: (count: number) => string;
    totalRecords: (count: number) => string;
    actions: string;
    editRecordAria: (moduleName: string) => string;
    deleteRecordAria: (moduleName: string) => string;
    showing: (start: number, end: number, total: number) => string;
    pageOf: (page: number, totalPages: number) => string;
    previous: string;
    next: string;
  };
  audit: {
    actions: Record<"ALL" | AuditAction, string>;
    eventCount: (count: number) => string;
    loading: string;
    loadErrorTitle: string;
    loadErrorFallback: string;
    emptyTitle: string;
    emptyAll: string;
    emptyFiltered: (actionLabel: string) => string;
    before: string;
    after: string;
  };
  guide: {
    title: string;
    subtitle: string;
    cta: string;
    step1Title: string;
    step1Prefix: string;
    step1Action: string;
    step1Middle: string;
    step1Types: string;
    step1Suffix: string;
    step2Title: string;
    step2Prefix: string;
    step2Action: string;
    step2Middle: string;
    step2SoftDelete: string;
    step2Suffix: string;
    step3Title: string;
    step3Body: string;
    step4Title: string;
    step4LockBadge: string;
    step4LockBody: string;
    step4SlotBadge: string;
    step4SlotBody: string;
    step5Title: string;
    step5Shortcut: string;
    step5Collapse: string;
    step5Compact: string;
  };
  account: {
    localBadge: string;
    logout: string;
    statModules: string;
    statCore: string;
    statDynamic: string;
    statRecords: string;
    profileTitle: string;
    profileSubtitle: string;
    displayName: string;
    displayNamePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    localSessionNote: string;
    saved: string;
    saveProfile: string;
    profileUpdatedToast: string;
  };
  settings: {
    appearanceTitle: string;
    appearanceSubtitle: string;
    themeLabel: string;
    darkMode: string;
    lightMode: string;
    languageLabel: string;
    languagePt: string;
    languageEn: string;
    interfaceTitle: string;
    interfaceSubtitle: string;
    reset: string;
    compactLabel: string;
    compactDescription: string;
    collapseLabel: string;
    collapseDescription: string;
    shortcutsTitle: string;
    shortcutSearch: string;
    environmentTitle: string;
    environmentSubtitle: string;
    databaseLabel: string;
    databaseConnected: string;
    fixedSchemaLabel: string;
    integrityLabel: string;
    coreLockLabel: string;
    coreLockBadge: string;
    resetToast: string;
  };
  login: {
    subtitle: string;
    username: string;
    password: string;
    submit: string;
    userRequired: string;
    passwordTooShort: string;
    demoNote: string;
  };
  dialogs: {
    editRecordTitle: (moduleName: string) => string;
    newRecordTitle: (moduleName: string) => string;
    requiredHint: string;
    selectPlaceholder: string;
    reloadData: string;
    createRecord: string;
    saveRecordError: string;
    deleteRecordTitle: string;
    deleteRecordDescription: string;
    deleteModuleTitle: (moduleName: string) => string;
    deleteModuleDescription: string;
    deleteModuleConfirm: string;
    newModuleTitle: string;
    newModuleDescription: string;
    moduleName: string;
    moduleNamePlaceholder: string;
    slugLabel: string;
    fieldsLabel: string;
    addField: string;
    fieldNumber: (index: number) => string;
    fieldLabelPlaceholder: string;
    fieldType: string;
    removeFieldAria: (index: number) => string;
    optionsLabel: string;
    optionsPlaceholder: string;
    requiredCheckbox: string;
    keyLabel: string;
    reviewFieldsError: string;
    createModuleError: string;
    createModuleSubmit: string;
    setupTitle: string;
    setupDescription1: string;
    setupDescription2: string;
    setupDescription3: string;
    setupFooter1: string;
    setupFooter2: string;
    noModulesTitle: string;
    noModulesDescription: string;
    modulesErrorTitle: string;
    recordCreatedToast: string;
    recordUpdatedToast: string;
    recordDeletedToast: string;
    moduleCreatedToast: (name: string) => string;
    moduleDeletedToast: (name: string) => string;
  };
}

const ptBR: Translations = {
  common: {
    save: "Salvar",
    saving: "Salvando...",
    saveChanges: "Salvar alterações",
    cancel: "Cancelar",
    delete: "Excluir",
    edit: "Editar",
    refresh: "Atualizar",
    clear: "Limpar",
    clearSearch: "Limpar busca",
    tryAgain: "Tentar novamente",
    close: "Fechar aviso",
    closeDialog: "Fechar janela",
    loading: "Carregando...",
    or: "ou",
    none: "Nenhuma",
    required: "Obrigatório",
    fieldTypeLabels: {
      text: "Texto",
      number: "Número",
      date: "Data",
      select: "Seleção",
      textarea: "Texto longo",
    },
  },
  sidebar: {
    navLabel: "Navegação de módulos",
    brand: "Universal CRUD",
    dashboard: "Dashboard",
    expand: "Expandir barra lateral",
    collapse: "Recolher barra lateral",
    closeMenu: "Fechar menu",
    searchPlaceholder: "Buscar...",
    searchAria: "Buscar módulos na barra lateral",
    clearSearchAria: "Limpar busca de módulos",
    coreHeading: "Núcleo fixo",
    coreEmpty: "Nenhum módulo fixo.",
    coreProtectedTitle: "Módulo do núcleo fixo (não pode ser excluído)",
    coreProtectedSr: "Núcleo fixo protegido",
    dynamicHeading: "Módulos dinâmicos",
    dynamicEmpty: "Nenhum módulo criado",
    dynamicNoResults: "Nenhum módulo encontrado.",
    noResults: "Nenhum resultado.",
    newModule: "Novo Módulo",
    createNewModuleAria: "Criar novo módulo",
    deleteModuleAria: (name) => `Excluir módulo ${name}`,
    systemHeading: "Sistema",
    guide: "Guia",
    audit: "Auditoria",
    settings: "Configurações",
    account: "Conta",
    logout: "Sair",
    switchToLight: "Ativar modo claro",
    switchToDark: "Ativar modo escuro",
    switchLanguageAria: "Alternar idioma entre PT-BR e EN",
  },
  header: {
    openMenuAria: "Abrir menu de módulos",
    dashboardTitle: "Dashboard",
    guideTitle: "Guia",
    auditTitle: "Auditoria",
    settingsTitle: "Configurações",
    accountTitle: "Conta",
    coreBadge: "Núcleo fixo",
    dynamicBadge: "Dinâmico",
    recordCount: (count) =>
      `${count} ${count === 1 ? "registro" : "registros"}`,
    newRecord: "Novo registro",
    newShort: "Novo",
  },
  dashboard: {
    subtitle: "Visão geral personalizável dos registros ativos.",
    addWidget: "Adicionar widget",
    restoreDefault: "Restaurar padrão",
    addWidgetTitle: "Novo widget",
    editWidgetTitle: "Editar widget",
    modalDescription: "Escolha o módulo e como deseja visualizar os dados.",
    fieldTitle: "Título do resumo",
    fieldTitlePlaceholder: "Ex.: Clientes por status",
    fieldModule: "Módulo",
    fieldType: "Tipo visual",
    fieldGroupBy: "Campo de agrupamento",
    noGroupFields: "Este módulo não possui campos para agrupamento.",
    types: {
      number: "Card numérico",
      bar: "Gráfico de barras",
      donut: "Gráfico de rosca",
    },
    defaultTitles: {
      totalClientes: "Total de Clientes",
      totalPedidos: "Total de Pedidos",
      resumoClientes: "Resumo de Clientes",
      resumoPedidos: "Resumo de Pedidos",
    },
    activeRecords: "registros ativos",
    total: "Total",
    emptyRecords: "Sem registros neste módulo ainda.",
    moduleMissing: "Módulo removido ou indisponível.",
    emptyWidgetsTitle: "Nenhum widget configurado",
    emptyWidgetsDescription:
      "Adicione um widget acima ou restaure os indicadores padrão.",
    uncategorized: "Não informado",
    others: "Outros",
    groupedBy: (label) => `Agrupado por ${label}`,
    validationTitleRequired: "Informe o título do widget.",
    validationModuleRequired: "Selecione um módulo.",
    validationGroupRequired: "Selecione um campo para agrupar.",
    createWidget: "Adicionar widget",
    saveWidget: "Salvar alterações",
    editWidgetAria: (title) => `Editar widget ${title}`,
    deleteWidgetAria: (title) => `Excluir widget ${title}`,
  },
  table: {
    searchPlaceholder: (moduleName) => `Buscar em ${moduleName.toLowerCase()}...`,
    searchAria: (moduleName) => `Buscar registros em ${moduleName}`,
    loadingRecords: (moduleName) => `Carregando registros de ${moduleName}...`,
    loadErrorTitle: "Não foi possível carregar os registros",
    emptyTitle: (moduleName) => `Nenhum registro em ${moduleName}`,
    emptyDescription:
      'Clique em "Novo registro" no topo para adicionar o primeiro item.',
    noResultsTitle: (query) => `Nenhum resultado para "${query}"`,
    inThisPage: (count) => `${count} nesta página`,
    totalRecords: (count) =>
      `${count} ${count === 1 ? "registro" : "registros"}`,
    actions: "Ações",
    editRecordAria: (moduleName) => `Editar registro em ${moduleName}`,
    deleteRecordAria: (moduleName) => `Excluir registro em ${moduleName}`,
    showing: (start, end, total) => `Exibindo ${start}–${end} de ${total}`,
    pageOf: (page, totalPages) => `Página ${page} de ${totalPages}`,
    previous: "Anterior",
    next: "Próxima",
  },
  audit: {
    actions: {
      ALL: "Todos",
      INSERT: "Criação",
      UPDATE: "Edição",
      SOFT_DELETE: "Arquivado",
      DELETE: "Exclusão",
    },
    eventCount: (count) => `${count} ${count === 1 ? "evento" : "eventos"}`,
    loading: "Carregando histórico de auditoria...",
    loadErrorTitle: "Não foi possível carregar a auditoria",
    loadErrorFallback: "Erro ao carregar os logs de auditoria.",
    emptyTitle: "Nenhum evento registrado",
    emptyAll:
      "Criações, edições e exclusões aparecerão aqui automaticamente.",
    emptyFiltered: (actionLabel) =>
      `Nenhum evento do tipo ${actionLabel} nos últimos 50 registros.`,
    before: "Antes",
    after: "Depois",
  },
  guide: {
    title: "Guia rápido do Universal CRUD",
    subtitle:
      "Resumo prático para criar módulos, operar registros e testar as travas de concorrência.",
    cta: "Criar meu primeiro módulo",
    step1Title: "Como criar um módulo dinâmico",
    step1Prefix: "Clique em ",
    step1Action: "+ Novo Módulo",
    step1Middle: " na barra lateral, defina o nome e adicione os campos desejados (",
    step1Types: "Texto, Número, Data, Seleção e Texto longo",
    step1Suffix: "). O módulo aparece na hora com tabela e validação Zod.",
    step2Title: "Como gerenciar registros (CRUD)",
    step2Prefix: "Use ",
    step2Action: "+ Novo registro",
    step2Middle:
      " no topo, filtre pela busca integrada e passe o mouse sobre uma linha para editar ou excluir. A exclusão usa ",
    step2SoftDelete: "Soft Delete",
    step2Suffix: ", preservando o histórico na aba Auditoria.",
    step3Title: "Núcleo fixo vs. Dinâmicos",
    step3Body:
      "Clientes e Pedidos exibem cadeado porque são protegidos por is_core = true na interface, no serviço e por trigger no banco. Já os módulos dinâmicos criados por você podem ser excluídos pelo ícone de lixeira ao passar o mouse na sidebar.",
    step4Title: "Concorrência na prática (como testar)",
    step4LockBadge: "Optimistic Locking",
    step4LockBody:
      "Abra o mesmo registro para editar em duas abas. Salve na primeira e tente salvar na segunda — o aviso de conflito aparece com o botão Recarregar dados.",
    step4SlotBadge: "Horário único · 23505",
    step4SlotBody:
      "Crie um módulo com os campos Data e Horario e tente salvar o mesmo dia/hora duas vezes. O Postgres bloqueia a reserva duplicada.",
    step5Title: "Atalhos e dicas rápidas",
    step5Shortcut: "Busca rápida na sidebar",
    step5Collapse: "Ícone no topo da sidebar recolhe o menu para ganhar espaço",
    step5Compact: "Modo compacto na tabela disponível em Configurações",
  },
  account: {
    localBadge: "Local",
    logout: "Sair",
    statModules: "Módulos",
    statCore: "Núcleo fixo",
    statDynamic: "Dinâmicos",
    statRecords: "Registros",
    profileTitle: "Perfil do workspace",
    profileSubtitle: "Informações exibidas localmente neste navegador.",
    displayName: "Nome de exibição",
    displayNamePlaceholder: "Administrador",
    email: "E-mail (opcional)",
    emailPlaceholder: "admin@exemplo.com",
    localSessionNote: "Sessão salva localmente (sem Supabase Auth neste MVP)",
    saved: "Salvo",
    saveProfile: "Salvar perfil",
    profileUpdatedToast: "Perfil atualizado.",
  },
  settings: {
    appearanceTitle: "Aparência e idioma",
    appearanceSubtitle:
      "Personalize o tema e o idioma da interface neste navegador.",
    themeLabel: "Tema",
    darkMode: "Modo escuro",
    lightMode: "Modo claro",
    languageLabel: "Idioma",
    languagePt: "Português (BR)",
    languageEn: "English",
    interfaceTitle: "Interface",
    interfaceSubtitle: "Preferências visuais salvas neste navegador.",
    reset: "Redefinir",
    compactLabel: "Modo compacto na tabela",
    compactDescription:
      "Reduz o espaçamento vertical das linhas para exibir mais registros.",
    collapseLabel: "Recolher barra lateral",
    collapseDescription:
      "Mantém apenas os ícones dos módulos visíveis no desktop.",
    shortcutsTitle: "Atalhos de teclado",
    shortcutSearch: "Buscar módulo na barra lateral",
    environmentTitle: "Ambiente e proteção",
    environmentSubtitle:
      "Resumo técnico somente leitura do workspace conectado.",
    databaseLabel: "Banco de dados",
    databaseConnected: "Supabase conectado",
    fixedSchemaLabel: "Estrutura fixa",
    integrityLabel: "Integridade CRUD",
    coreLockLabel: "Núcleo fixo (is_core)",
    coreLockBadge: "Bloqueado contra exclusão",
    resetToast: "Preferências redefinidas.",
  },
  login: {
    subtitle: "Entre para acessar o workspace local.",
    username: "Usuário",
    password: "Senha",
    submit: "Entrar no workspace",
    userRequired: "Informe o nome de usuário.",
    passwordTooShort: "Informe uma senha com pelo menos 4 caracteres.",
    demoNote:
      "Acesso demonstrativo local do MVP (sem autenticação no servidor). Use qualquer senha com 4+ caracteres para entrar.",
  },
  dialogs: {
    editRecordTitle: (name) => `Editar em ${name}`,
    newRecordTitle: (name) => `Novo em ${name}`,
    requiredHint: "Campos marcados com * são obrigatórios.",
    selectPlaceholder: "Selecione uma opção",
    reloadData: "Recarregar dados",
    createRecord: "Criar registro",
    saveRecordError: "Erro ao salvar o registro.",
    deleteRecordTitle: "Excluir registro",
    deleteRecordDescription:
      "Este registro será arquivado (soft delete) e ficará registrado no histórico de auditoria.",
    deleteModuleTitle: (name) => `Excluir "${name}"`,
    deleteModuleDescription:
      "Todos os registros deste módulo serão removidos permanentemente. Deseja continuar?",
    deleteModuleConfirm: "Excluir módulo",
    newModuleTitle: "Novo módulo",
    newModuleDescription:
      "Defina o nome e os campos (ex.: Agendamentos, Serviços ou Estoque).",
    moduleName: "Nome do módulo",
    moduleNamePlaceholder: "Ex.: Agendamentos",
    slugLabel: "slug",
    fieldsLabel: "Campos",
    addField: "Adicionar campo",
    fieldNumber: (index) => `Campo ${index}`,
    fieldLabelPlaceholder: "Ex.: Data da consulta",
    fieldType: "Tipo",
    removeFieldAria: (index) => `Remover campo ${index}`,
    optionsLabel: "Opções (separadas por vírgula)",
    optionsPlaceholder: "Ex.: Agendado, Confirmado, Cancelado",
    requiredCheckbox: "Obrigatório",
    keyLabel: "chave",
    reviewFieldsError: "Revise os campos destacados antes de criar o módulo.",
    createModuleError: "Erro ao criar o módulo.",
    createModuleSubmit: "Criar módulo",
    setupTitle: "Configure o Supabase",
    setupDescription1: "Crie o arquivo",
    setupDescription2: "em",
    setupDescription3: "com base no",
    setupFooter1: "Execute",
    setupFooter2: "no SQL Editor e reinicie o servidor.",
    noModulesTitle: "Nenhum módulo disponível",
    noModulesDescription: "Execute supabase/schema.sql ou crie um módulo dinâmico abaixo.",
    modulesErrorTitle: "Erro ao carregar módulos",
    recordCreatedToast: "Registro criado.",
    recordUpdatedToast: "Registro atualizado.",
    recordDeletedToast: "Registro arquivado com sucesso.",
    moduleCreatedToast: (name) => `Módulo "${name}" criado.`,
    moduleDeletedToast: (name) => `Módulo "${name}" excluído.`,
  },
};

const en: Translations = {
  common: {
    save: "Save",
    saving: "Saving...",
    saveChanges: "Save changes",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    refresh: "Refresh",
    clear: "Clear",
    clearSearch: "Clear search",
    tryAgain: "Try again",
    close: "Dismiss notice",
    closeDialog: "Close dialog",
    loading: "Loading...",
    or: "or",
    none: "None",
    required: "Required",
    fieldTypeLabels: {
      text: "Text",
      number: "Number",
      date: "Date",
      select: "Select",
      textarea: "Long text",
    },
  },
  sidebar: {
    navLabel: "Module navigation",
    brand: "Universal CRUD",
    dashboard: "Dashboard",
    expand: "Expand sidebar",
    collapse: "Collapse sidebar",
    closeMenu: "Close menu",
    searchPlaceholder: "Search...",
    searchAria: "Search modules in sidebar",
    clearSearchAria: "Clear module search",
    coreHeading: "Core modules",
    coreEmpty: "No core modules.",
    coreProtectedTitle: "Core module (protected against deletion)",
    coreProtectedSr: "Protected core module",
    dynamicHeading: "Dynamic modules",
    dynamicEmpty: "No modules yet",
    dynamicNoResults: "No matching modules.",
    noResults: "No results.",
    newModule: "New Module",
    createNewModuleAria: "Create new module",
    deleteModuleAria: (name) => `Delete module ${name}`,
    systemHeading: "System",
    guide: "Guide",
    audit: "Audit Log",
    settings: "Settings",
    account: "Account",
    logout: "Sign out",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    switchLanguageAria: "Switch language between PT-BR and EN",
  },
  header: {
    openMenuAria: "Open module menu",
    dashboardTitle: "Dashboard",
    guideTitle: "Guide",
    auditTitle: "Audit Log",
    settingsTitle: "Settings",
    accountTitle: "Account",
    coreBadge: "Core",
    dynamicBadge: "Dynamic",
    recordCount: (count) => `${count} ${count === 1 ? "record" : "records"}`,
    newRecord: "New record",
    newShort: "New",
  },
  dashboard: {
    subtitle: "Customizable overview of active records.",
    addWidget: "Add widget",
    restoreDefault: "Restore defaults",
    addWidgetTitle: "New widget",
    editWidgetTitle: "Edit widget",
    modalDescription: "Choose a module and how to display its data.",
    fieldTitle: "Summary title",
    fieldTitlePlaceholder: "e.g., Clients by status",
    fieldModule: "Module",
    fieldType: "Visual type",
    fieldGroupBy: "Group by field",
    noGroupFields: "This module has no fields available for grouping.",
    types: {
      number: "Numeric card",
      bar: "Bar chart",
      donut: "Donut chart",
    },
    defaultTitles: {
      totalClientes: "Total Clients",
      totalPedidos: "Total Orders",
      resumoClientes: "Clients Overview",
      resumoPedidos: "Orders Overview",
    },
    activeRecords: "active records",
    total: "Total",
    emptyRecords: "No records in this module yet.",
    moduleMissing: "Module removed or unavailable.",
    emptyWidgetsTitle: "No widgets configured",
    emptyWidgetsDescription:
      "Add a widget above or restore the default indicators.",
    uncategorized: "Unspecified",
    others: "Others",
    groupedBy: (label) => `Grouped by ${label}`,
    validationTitleRequired: "Enter a widget title.",
    validationModuleRequired: "Select a module.",
    validationGroupRequired: "Select a grouping field.",
    createWidget: "Add widget",
    saveWidget: "Save changes",
    editWidgetAria: (title) => `Edit widget ${title}`,
    deleteWidgetAria: (title) => `Delete widget ${title}`,
  },
  table: {
    searchPlaceholder: (moduleName) => `Search in ${moduleName.toLowerCase()}...`,
    searchAria: (moduleName) => `Search records in ${moduleName}`,
    loadingRecords: (moduleName) => `Loading ${moduleName} records...`,
    loadErrorTitle: "Could not load records",
    emptyTitle: (moduleName) => `No records in ${moduleName}`,
    emptyDescription: 'Click "New record" above to add the first item.',
    noResultsTitle: (query) => `No results for "${query}"`,
    inThisPage: (count) => `${count} on this page`,
    totalRecords: (count) => `${count} ${count === 1 ? "record" : "records"}`,
    actions: "Actions",
    editRecordAria: (moduleName) => `Edit record in ${moduleName}`,
    deleteRecordAria: (moduleName) => `Delete record in ${moduleName}`,
    showing: (start, end, total) => `Showing ${start}–${end} of ${total}`,
    pageOf: (page, totalPages) => `Page ${page} of ${totalPages}`,
    previous: "Previous",
    next: "Next",
  },
  audit: {
    actions: {
      ALL: "All",
      INSERT: "Created",
      UPDATE: "Updated",
      SOFT_DELETE: "Archived",
      DELETE: "Deleted",
    },
    eventCount: (count) => `${count} ${count === 1 ? "event" : "events"}`,
    loading: "Loading audit history...",
    loadErrorTitle: "Could not load audit log",
    loadErrorFallback: "Error loading audit logs.",
    emptyTitle: "No events recorded",
    emptyAll: "Creates, updates, and deletions will appear here automatically.",
    emptyFiltered: (actionLabel) =>
      `No ${actionLabel} events in the last 50 records.`,
    before: "Before",
    after: "After",
  },
  guide: {
    title: "Universal CRUD Quick Guide",
    subtitle:
      "A concise walkthrough to create modules, manage records, and test concurrency guards.",
    cta: "Create my first module",
    step1Title: "How to create a dynamic module",
    step1Prefix: "Click ",
    step1Action: "+ New Module",
    step1Middle: " in the sidebar, pick a name, and add fields (",
    step1Types: "Text, Number, Date, Select, and Long text",
    step1Suffix: "). The module appears instantly with Zod validation.",
    step2Title: "How to manage records (CRUD)",
    step2Prefix: "Use ",
    step2Action: "+ New record",
    step2Middle:
      " at the top, search directly in the table, and hover a row to edit or delete. Deletion uses ",
    step2SoftDelete: "Soft Delete",
    step2Suffix: ", preserving history inside Audit Log.",
    step3Title: "Core vs. Dynamic modules",
    step3Body:
      "Clientes and Pedidos display a lock icon because they are protected by is_core = true in the UI, service layer, and database triggers. Dynamic modules you create can be deleted via the trash icon on hover.",
    step4Title: "Concurrency in practice (how to test)",
    step4LockBadge: "Optimistic Locking",
    step4LockBody:
      "Open the same record for editing in two tabs. Save in the first, then try saving in the second — a conflict warning appears with a Reload data button.",
    step4SlotBadge: "Unique slot · 23505",
    step4SlotBody:
      "Create a module with Date and Horario fields and try saving the same date/time twice. Postgres rejects the duplicate booking.",
    step5Title: "Shortcuts and quick tips",
    step5Shortcut: "Quick search in sidebar",
    step5Collapse: "Top sidebar icon collapses the menu to save space",
    step5Compact: "Compact table mode available in Settings",
  },
  account: {
    localBadge: "Local",
    logout: "Sign out",
    statModules: "Modules",
    statCore: "Core",
    statDynamic: "Dynamic",
    statRecords: "Records",
    profileTitle: "Workspace profile",
    profileSubtitle: "Information stored locally in this browser.",
    displayName: "Display name",
    displayNamePlaceholder: "Administrator",
    email: "Email (optional)",
    emailPlaceholder: "admin@example.com",
    localSessionNote: "Session stored locally (no Supabase Auth in this MVP)",
    saved: "Saved",
    saveProfile: "Save profile",
    profileUpdatedToast: "Profile updated.",
  },
  settings: {
    appearanceTitle: "Appearance & language",
    appearanceSubtitle:
      "Customize the interface theme and language in this browser.",
    themeLabel: "Theme",
    darkMode: "Dark mode",
    lightMode: "Light mode",
    languageLabel: "Language",
    languagePt: "Português (BR)",
    languageEn: "English",
    interfaceTitle: "Interface",
    interfaceSubtitle: "Visual preferences saved in this browser.",
    reset: "Reset",
    compactLabel: "Compact table mode",
    compactDescription: "Reduces vertical row spacing to fit more records.",
    collapseLabel: "Collapse sidebar",
    collapseDescription: "Shows only module icons on desktop viewports.",
    shortcutsTitle: "Keyboard shortcuts",
    shortcutSearch: "Search modules in sidebar",
    environmentTitle: "Environment & protection",
    environmentSubtitle: "Read-only summary of the connected workspace.",
    databaseLabel: "Database",
    databaseConnected: "Supabase connected",
    fixedSchemaLabel: "Fixed schema",
    integrityLabel: "CRUD integrity",
    coreLockLabel: "Core modules (is_core)",
    coreLockBadge: "Deletion locked",
    resetToast: "Preferences reset.",
  },
  login: {
    subtitle: "Sign in to access the local workspace.",
    username: "Username",
    password: "Password",
    submit: "Enter workspace",
    userRequired: "Please enter a username.",
    passwordTooShort: "Please enter a password with at least 4 characters.",
    demoNote:
      "Local MVP demo gate (no server authentication). Use any password with 4+ characters to continue.",
  },
  dialogs: {
    editRecordTitle: (name) => `Edit in ${name}`,
    newRecordTitle: (name) => `New in ${name}`,
    requiredHint: "Fields marked with * are required.",
    selectPlaceholder: "Select an option",
    reloadData: "Reload data",
    createRecord: "Create record",
    saveRecordError: "Error saving record.",
    deleteRecordTitle: "Archive record",
    deleteRecordDescription:
      "This record will be archived (soft delete) and recorded in the audit log.",
    deleteModuleTitle: (name) => `Delete "${name}"`,
    deleteModuleDescription:
      "All records inside this module will be permanently removed. Continue?",
    deleteModuleConfirm: "Delete module",
    newModuleTitle: "New module",
    newModuleDescription:
      "Set a name and fields (e.g., Bookings, Services, or Inventory).",
    moduleName: "Module name",
    moduleNamePlaceholder: "e.g., Bookings",
    slugLabel: "slug",
    fieldsLabel: "Fields",
    addField: "Add field",
    fieldNumber: (index) => `Field ${index}`,
    fieldLabelPlaceholder: "e.g., Appointment date",
    fieldType: "Type",
    removeFieldAria: (index) => `Remove field ${index}`,
    optionsLabel: "Options (comma-separated)",
    optionsPlaceholder: "e.g., Scheduled, Confirmed, Canceled",
    requiredCheckbox: "Required",
    keyLabel: "key",
    reviewFieldsError: "Review the highlighted fields before creating the module.",
    createModuleError: "Error creating module.",
    createModuleSubmit: "Create module",
    setupTitle: "Configure Supabase",
    setupDescription1: "Create a",
    setupDescription2: "file inside",
    setupDescription3: "based on",
    setupFooter1: "Run",
    setupFooter2: "in the SQL Editor and restart the server.",
    noModulesTitle: "No modules available",
    noModulesDescription:
      "Run supabase/schema.sql or create a dynamic module below.",
    modulesErrorTitle: "Error loading modules",
    recordCreatedToast: "Record created.",
    recordUpdatedToast: "Record updated.",
    recordDeletedToast: "Record archived successfully.",
    moduleCreatedToast: (name) => `Module "${name}" created.`,
    moduleDeletedToast: (name) => `Module "${name}" deleted.`,
  },
};

const DICTIONARIES: Record<Language, Translations> = {
  "pt-BR": ptBR,
  en,
};

interface PreferencesContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  t: Translations;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_KEY);
    if (saved === "en" || saved === "pt-BR") return saved;
  } catch {
    // ignore storage errors
  }
  return "pt-BR";
}

function getInitialTheme(): Theme {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore storage errors
  }
  return "dark";
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem(LANGUAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next: Language = prev === "pt-BR" ? "en" : "pt-BR";
      try {
        window.localStorage.setItem(LANGUAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#09090b" : "#f8f9fb");
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
      theme,
      setTheme,
      toggleTheme,
      t: DICTIONARIES[language],
    }),
    [language, setLanguage, toggleLanguage, theme, setTheme, toggleTheme]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within a PreferencesProvider");
  }
  return ctx;
}
