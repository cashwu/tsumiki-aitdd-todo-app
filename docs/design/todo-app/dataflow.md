# データフロー図

## システム全体のデータフロー

```mermaid
flowchart TD
    A[ユーザー] --> B[UI Components]
    B --> C[State Management]
    C --> D[Business Logic]
    D --> E[Local Storage]
    E --> D
    D --> C
    C --> B
    B --> A
    
    F[Browser API] --> G[Storage Service]
    G --> D
    
    H[Validation Service] --> D
    I[Filter Service] --> D
```

## コンポーネント構成図

```mermaid
graph TD
    App[App Component] --> Header[Header Component]
    App --> TaskList[TaskList Component]
    App --> Footer[Footer Component]
    
    TaskList --> TaskForm[TaskForm Component]
    TaskList --> FilterBar[FilterBar Component]
    TaskList --> TaskItem1[TaskItem Component]
    TaskList --> TaskItem2[TaskItem Component]
    TaskList --> TaskItemN[TaskItem Component ...]
    
    TaskItem1 --> EditForm[EditForm Component]
    TaskItem1 --> DeleteDialog[DeleteDialog Component]
    
    Header --> ThemeToggle[ThemeToggle Component]
    Footer --> Stats[Stats Component]
```

## ユーザーインタラクションフロー

### 1. タスク作成フロー

```mermaid
sequenceDiagram
    participant U as User
    participant UI as TaskForm
    participant S as State Store
    participant V as Validator
    participant LS as Local Storage
    
    U->>UI: クリック "新規タスク"
    UI->>UI: フォーム表示
    U->>UI: タスク内容入力
    U->>UI: "保存" ボタンクリック
    UI->>V: バリデーション実行
    V-->>UI: バリデーション結果
    
    alt バリデーション成功
        UI->>S: createTask アクション
        S->>S: 新しいタスクをstate追加
        S->>LS: データ保存
        LS-->>S: 保存完了
        S-->>UI: state更新通知
        UI-->>U: タスクリスト更新表示
        UI->>UI: フォームリセット
    else バリデーション失敗
        UI-->>U: エラーメッセージ表示
    end
```

### 2. タスク編集フロー

```mermaid
sequenceDiagram
    participant U as User
    participant TI as TaskItem
    participant EF as EditForm
    participant S as State Store
    participant V as Validator
    participant LS as Local Storage
    
    U->>TI: ダブルクリック
    TI->>TI: 編集モード切り替え
    TI->>EF: 編集フォーム表示
    U->>EF: 内容編集
    U->>EF: "保存" ボタンクリック
    EF->>V: バリデーション実行
    V-->>EF: バリデーション結果
    
    alt バリデーション成功
        EF->>S: updateTask アクション
        S->>S: タスク更新
        S->>LS: データ保存
        LS-->>S: 保存完了
        S-->>TI: state更新通知
        TI-->>U: 表示モードに切り替え
    else バリデーション失敗
        EF-->>U: エラーメッセージ表示
    end
```

### 3. タスク削除フロー

```mermaid
sequenceDiagram
    participant U as User
    participant TI as TaskItem
    participant DD as DeleteDialog
    participant S as State Store
    participant LS as Local Storage
    
    U->>TI: "削除" ボタンクリック
    TI->>DD: 確認ダイアログ表示
    U->>DD: "削除する" ボタンクリック
    DD->>S: deleteTask アクション
    S->>S: タスク削除
    S->>LS: データ保存
    LS-->>S: 保存完了
    S-->>TI: state更新通知
    TI-->>U: タスクアイテム非表示
    DD->>DD: ダイアログ閉じる
```

### 4. タスクステータス変更フロー

```mermaid
sequenceDiagram
    participant U as User
    participant TI as TaskItem
    participant S as State Store
    participant LS as Local Storage
    
    U->>TI: チェックボックスクリック
    TI->>S: toggleTaskStatus アクション
    S->>S: ステータス切り替え
    S->>LS: データ保存
    LS-->>S: 保存完了
    S-->>TI: state更新通知
    TI-->>U: 表示スタイル更新
```

## 状態管理フロー

```mermaid
stateDiagram-v2
    [*] --> AppInitialized
    AppInitialized --> LoadingData
    LoadingData --> DataLoaded: 成功
    LoadingData --> LoadError: 失敗
    LoadError --> DataLoaded: リトライ成功
    
    DataLoaded --> TaskCreating: 新規作成
    TaskCreating --> DataLoaded: 保存完了
    TaskCreating --> TaskCreating: バリデーションエラー
    
    DataLoaded --> TaskEditing: 編集開始
    TaskEditing --> DataLoaded: 保存完了
    TaskEditing --> DataLoaded: キャンセル
    TaskEditing --> TaskEditing: バリデーションエラー
    
    DataLoaded --> TaskDeleting: 削除確認
    TaskDeleting --> DataLoaded: 削除実行
    TaskDeleting --> DataLoaded: キャンセル
    
    DataLoaded --> Filtering: フィルター適用
    Filtering --> DataLoaded: フィルター解除
```

## データ永続化フロー

```mermaid
flowchart TD
    A[State Change] --> B{Local Storage Available?}
    B -->|Yes| C[Serialize State]
    B -->|No| D[Show Warning]
    C --> E[Write to Local Storage]
    E --> F{Storage Success?}
    F -->|Yes| G[Update UI Status]
    F -->|No| H[Show Error Message]
    H --> I[Fallback: In-Memory Only]
    
    J[App Initialization] --> K[Read Local Storage]
    K --> L{Data Exists?}
    L -->|Yes| M[Deserialize Data]
    L -->|No| N[Initialize Empty State]
    M --> O[Validate Data Structure]
    O --> P{Valid?}
    P -->|Yes| Q[Load into State]
    P -->|No| R[Reset to Default]
    N --> Q
    R --> Q
```

## エラーハンドリングフロー

```mermaid
flowchart TD
    A[User Action] --> B[Validation]
    B --> C{Valid?}
    C -->|No| D[Show Validation Error]
    C -->|Yes| E[Execute Action]
    E --> F{Local Storage Available?}
    F -->|No| G[Show Storage Warning]
    F -->|Yes| H[Save Data]
    H --> I{Save Success?}
    I -->|No| J[Show Save Error]
    I -->|Yes| K[Update UI]
    
    G --> L[Continue in Memory Mode]
    J --> M[Offer Retry Option]
    M --> H
    L --> K
    D --> N[Focus Error Field]
```

## フィルタリング・検索フロー

```mermaid
sequenceDiagram
    participant U as User
    participant FB as FilterBar
    participant FS as FilterService
    participant S as State Store
    participant TL as TaskList
    
    U->>FB: フィルター選択
    FB->>FS: applyFilter(criteria)
    FS->>S: getFilteredTasks()
    S-->>FS: filtered task list
    FS-->>FB: processed results
    FB->>S: updateVisibleTasks アクション
    S-->>TL: filtered data
    TL-->>U: フィルター済みリスト表示
    
    Note over U,TL: リアルタイム検索の場合
    U->>FB: 検索文字入力
    FB->>FS: search(query) [debounced]
    FS->>S: searchTasks(query)
    S-->>FS: search results
    FS-->>FB: matched tasks
    FB->>S: updateVisibleTasks アクション
    S-->>TL: search results
    TL-->>U: 検索結果表示
```

## パフォーマンス最適化フロー

```mermaid
flowchart TD
    A[Large Task List] --> B[Virtual Scrolling]
    B --> C[Render Visible Items Only]
    
    D[Frequent Updates] --> E[Debounce Input]
    E --> F[Batch State Updates]
    
    G[Component Re-render] --> H[React.memo]
    H --> I[Props Comparison]
    I -->|Changed| J[Re-render]
    I -->|Unchanged| K[Skip Render]
    
    L[State Change] --> M[useMemo/useCallback]
    M --> N[Memoized Values]
    N --> O[Prevent Unnecessary Calculations]
```

## オフライン対応フロー

```mermaid
stateDiagram-v2
    [*] --> Online
    Online --> Offline: 接続失敗
    Offline --> Online: 接続回復
    
    Online --> SyncPending: データ変更
    SyncPending --> Online: 同期完了
    
    Offline --> OfflineMode: ローカル操作継続
    OfflineMode --> PendingSync: データ変更
    PendingSync --> Online: 接続回復
    Online --> SyncConflict: 競合検出
    SyncConflict --> Online: 競合解決
```