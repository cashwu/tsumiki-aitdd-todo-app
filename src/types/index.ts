// ========================================
// Core Entity Interfaces
// ========================================

/**
 * タスクの優先度レベル
 */
export type Priority = 'low' | 'medium' | 'high';

/**
 * タスクのステータス
 */
export type TaskStatus = 'pending' | 'completed';

/**
 * タスクのカテゴリ
 */
export type TaskCategory = 'work' | 'personal' | 'shopping' | 'health' | 'other';

/**
 * フィルターの種類
 */
export type FilterType = 'all' | 'pending' | 'completed' | 'priority' | 'category' | 'dueDate';

/**
 * ソートの種類
 */
export type SortType = 'createdAt' | 'updatedAt' | 'dueDate' | 'priority' | 'title';

/**
 * ソート順序
 */
export type SortOrder = 'asc' | 'desc';

// ========================================
// Task Entity
// ========================================

/**
 * タスクエンティティの基本構造
 */
export interface Task {
  /** 一意識別子 */
  id: string;
  /** タスクのタイトル */
  title: string;
  /** タスクの詳細説明（オプション） */
  description?: string;
  /** タスクのステータス */
  status: TaskStatus;
  /** 優先度（オプション） */
  priority?: Priority;
  /** カテゴリ（オプション） */
  category?: TaskCategory;
  /** 期限日（オプション） */
  dueDate?: Date;
  /** 作成日時 */
  createdAt: Date;
  /** 更新日時 */
  updatedAt: Date;
  /** 完了日時（オプション） */
  completedAt?: Date;
}

/**
 * 新規タスク作成時のインターフェース
 */
export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: Priority;
  category?: TaskCategory;
  dueDate?: Date;
}

/**
 * タスク更新時のインターフェース
 */
export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: Priority;
  category?: TaskCategory;
  dueDate?: Date;
}

// ========================================
// State Management Interfaces
// ========================================

/**
 * アプリケーション全体の状態
 */
export interface AppState {
  /** タスク関連の状態 */
  tasks: TaskState;
  /** UI関連の状態 */
  ui: UiState;
  /** アプリケーション設定 */
  settings: SettingsState;
}

/**
 * タスク状態管理
 */
export interface TaskState {
  /** 全タスクのリスト */
  items: Task[];
  /** 表示中のタスク（フィルター適用後） */
  visibleItems: Task[];
  /** 読み込み状態 */
  loading: boolean;
  /** エラー状態 */
  error: string | null;
  /** 最後の同期日時 */
  lastSyncAt: Date | null;
}

/**
 * UI状態管理
 */
export interface UiState {
  /** 編集中のタスクID */
  editingTaskId: string | null;
  /** 削除確認ダイアログ表示状態 */
  showDeleteDialog: boolean;
  /** 削除対象のタスクID */
  deleteTargetId: string | null;
  /** 新規作成フォーム表示状態 */
  showCreateForm: boolean;
  /** フィルター設定 */
  filter: FilterState;
  /** ソート設定 */
  sort: SortState;
  /** 検索クエリ */
  searchQuery: string;
  /** サイドバー表示状態 */
  sidebarOpen: boolean;
}

/**
 * フィルター状態
 */
export interface FilterState {
  /** 適用中のフィルタータイプ */
  type: FilterType;
  /** 優先度フィルター */
  priority?: Priority;
  /** カテゴリフィルター */
  category?: TaskCategory;
  /** 期限日フィルター */
  dueDateRange?: {
    start: Date;
    end: Date;
  };
}

/**
 * ソート状態
 */
export interface SortState {
  /** ソートフィールド */
  field: SortType;
  /** ソート順序 */
  order: SortOrder;
}

/**
 * アプリケーション設定
 */
export interface SettingsState {
  /** ダークモード設定 */
  darkMode: boolean;
  /** 言語設定 */
  language: 'ja' | 'en';
  /** 通知設定 */
  notifications: boolean;
  /** 自動保存間隔（秒） */
  autoSaveInterval: number;
  /** 1ページあたりの表示件数 */
  itemsPerPage: number;
}

// ========================================
// Service Interfaces
// ========================================

/**
 * タスクサービスのインターフェース
 */
export interface TaskService {
  /** 全タスクを取得 */
  getAllTasks(): Promise<Task[]>;
  /** IDでタスクを取得 */
  getTaskById(id: string): Promise<Task | null>;
  /** 新規タスクを作成 */
  createTask(input: CreateTaskInput): Promise<Task>;
  /** タスクを更新 */
  updateTask(id: string, input: UpdateTaskInput): Promise<Task>;
  /** タスクを削除 */
  deleteTask(id: string): Promise<void>;
  /** タスクステータスを切り替え */
  toggleTaskStatus(id: string): Promise<Task>;
  /** タスクを検索 */
  searchTasks(query: string): Promise<Task[]>;
  /** フィルター適用 */
  filterTasks(filter: FilterState): Promise<Task[]>;
}

/**
 * ストレージサービスのインターフェース
 */
export interface StorageService {
  /** データを保存 */
  save<T>(key: string, data: T): Promise<void>;
  /** データを読み込み */
  load<T>(key: string): Promise<T | null>;
  /** データを削除 */
  remove(key: string): Promise<void>;
  /** 全データをクリア */
  clear(): Promise<void>;
  /** ストレージ使用可能かチェック */
  isAvailable(): boolean;
  /** ストレージ容量を取得 */
  getStorageInfo(): Promise<StorageInfo>;
}

/**
 * ストレージ情報
 */
export interface StorageInfo {
  /** 使用中のサイズ（バイト） */
  used: number;
  /** 利用可能なサイズ（バイト） */
  available: number;
  /** 総容量（バイト） */
  total: number;
}

/**
 * バリデーションサービスのインターフェース
 */
export interface ValidationService {
  /** タスク作成入力を検証 */
  validateCreateTask(input: CreateTaskInput): ValidationResult;
  /** タスク更新入力を検証 */
  validateUpdateTask(input: UpdateTaskInput): ValidationResult;
  /** タスクタイトルを検証 */
  validateTitle(title: string): ValidationResult;
  /** 期限日を検証 */
  validateDueDate(date: Date): ValidationResult;
}

/**
 * バリデーション結果
 */
export interface ValidationResult {
  /** バリデーション成功フラグ */
  isValid: boolean;
  /** エラーメッセージのリスト */
  errors: ValidationError[];
}

/**
 * バリデーションエラー
 */
export interface ValidationError {
  /** エラーが発生したフィールド */
  field: string;
  /** エラーメッセージ */
  message: string;
  /** エラーコード */
  code: string;
}

// ========================================
// Component Props Interfaces
// ========================================

/**
 * TaskItemコンポーネントのProps
 */
export interface TaskItemProps {
  /** 表示するタスク */
  task: Task;
  /** 編集モードかどうか */
  isEditing: boolean;
  /** タスク更新時のコールバック */
  onUpdate: (task: Task) => void;
  /** タスク削除時のコールバック */
  onDelete: (id: string) => void;
  /** ステータス切り替え時のコールバック */
  onToggleStatus: (id: string) => void;
  /** 編集開始時のコールバック */
  onStartEdit: (id: string) => void;
  /** 編集キャンセル時のコールバック */
  onCancelEdit: () => void;
}

/**
 * TaskFormコンポーネントのProps
 */
export interface TaskFormProps {
  /** 初期値（編集時） */
  initialValues?: CreateTaskInput;
  /** フォーム送信時のコールバック */
  onSubmit: (input: CreateTaskInput) => void;
  /** キャンセル時のコールバック */
  onCancel: () => void;
  /** 読み込み状態 */
  loading?: boolean;
}

/**
 * TaskListコンポーネントのProps
 */
export interface TaskListProps {
  /** 表示するタスクのリスト */
  tasks: Task[];
  /** 読み込み状態 */
  loading?: boolean;
  /** エラーメッセージ */
  error?: string | null;
  /** タスク選択時のコールバック */
  onTaskSelect?: (task: Task) => void;
}

/**
 * FilterBarコンポーネントのProps
 */
export interface FilterBarProps {
  /** 現在のフィルター状態 */
  filter: FilterState;
  /** 検索クエリ */
  searchQuery: string;
  /** フィルター変更時のコールバック */
  onFilterChange: (filter: FilterState) => void;
  /** 検索クエリ変更時のコールバック */
  onSearchChange: (query: string) => void;
  /** フィルターリセット時のコールバック */
  onFilterReset: () => void;
}

/**
 * DeleteDialogコンポーネントのProps
 */
export interface DeleteDialogProps {
  /** ダイアログ表示状態 */
  open: boolean;
  /** 削除対象のタスク */
  task: Task | null;
  /** 削除確認時のコールバック */
  onConfirm: () => void;
  /** キャンセル時のコールバック */
  onCancel: () => void;
  /** 読み込み状態 */
  loading?: boolean;
}

// ========================================
// Hook Interfaces
// ========================================

/**
 * useTasks フックの戻り値
 */
export interface UseTasksReturn {
  /** タスクのリスト */
  tasks: Task[];
  /** 表示中のタスク */
  visibleTasks: Task[];
  /** 読み込み状態 */
  loading: boolean;
  /** エラー状態 */
  error: string | null;
  /** タスク作成 */
  createTask: (input: CreateTaskInput) => Promise<void>;
  /** タスク更新 */
  updateTask: (id: string, input: UpdateTaskInput) => Promise<void>;
  /** タスク削除 */
  deleteTask: (id: string) => Promise<void>;
  /** ステータス切り替え */
  toggleTaskStatus: (id: string) => Promise<void>;
  /** タスク検索 */
  searchTasks: (query: string) => void;
  /** フィルター適用 */
  applyFilter: (filter: FilterState) => void;
  /** データリフレッシュ */
  refresh: () => Promise<void>;
}

/**
 * useLocalStorage フックの戻り値
 */
export interface UseLocalStorageReturn<T> {
  /** 格納されている値 */
  value: T | null;
  /** 値を設定 */
  setValue: (value: T) => void;
  /** 値を削除 */
  removeValue: () => void;
  /** 読み込み状態 */
  loading: boolean;
  /** エラー状態 */
  error: string | null;
}

// ========================================
// API Response Interfaces (Future Extension)
// ========================================

/**
 * API共通レスポンス形式
 */
export interface ApiResponse<T> {
  /** 成功フラグ */
  success: boolean;
  /** レスポンスデータ */
  data?: T;
  /** エラー情報 */
  error?: ApiError;
  /** メタデータ */
  meta?: ResponseMeta;
}

/**
 * APIエラー情報
 */
export interface ApiError {
  /** エラーコード */
  code: string;
  /** エラーメッセージ */
  message: string;
  /** 詳細エラー情報 */
  details?: Record<string, unknown>;
}

/**
 * レスポンスメタデータ
 */
export interface ResponseMeta {
  /** リクエストID */
  requestId: string;
  /** タイムスタンプ */
  timestamp: Date;
  /** ページネーション情報 */
  pagination?: PaginationInfo;
}

/**
 * ページネーション情報
 */
export interface PaginationInfo {
  /** 現在のページ */
  page: number;
  /** 1ページあたりの件数 */
  limit: number;
  /** 総件数 */
  total: number;
  /** 総ページ数 */
  totalPages: number;
}

// ========================================
// Event Interfaces
// ========================================

/**
 * カスタムイベントの基底インターフェース
 */
export interface BaseEvent {
  /** イベントタイプ */
  type: string;
  /** タイムスタンプ */
  timestamp: Date;
}

/**
 * タスク関連イベント
 */
export interface TaskEvent extends BaseEvent {
  /** 対象タスクID */
  taskId: string;
  /** イベントペイロード */
  payload?: Record<string, unknown>;
}

/**
 * タスク作成イベント
 */
export interface TaskCreatedEvent extends TaskEvent {
  type: 'task:created';
  payload: {
    task: Task;
  };
}

/**
 * タスク更新イベント
 */
export interface TaskUpdatedEvent extends TaskEvent {
  type: 'task:updated';
  payload: {
    task: Task;
    previousTask: Task;
  };
}

/**
 * タスク削除イベント
 */
export interface TaskDeletedEvent extends TaskEvent {
  type: 'task:deleted';
  payload: {
    deletedTask: Task;
  };
}

// ========================================
// Configuration Interfaces
// ========================================

/**
 * アプリケーション設定
 */
export interface AppConfig {
  /** アプリケーション名 */
  appName: string;
  /** バージョン */
  version: string;
  /** 環境 */
  environment: 'development' | 'production' | 'test';
  /** ストレージキー */
  storageKeys: {
    tasks: string;
    settings: string;
    ui: string;
  };
  /** バリデーション設定 */
  validation: {
    maxTitleLength: number;
    maxDescriptionLength: number;
    maxTasksCount: number;
  };
  /** UI設定 */
  ui: {
    debounceDelay: number;
    autoSaveInterval: number;
    animationDuration: number;
  };
}