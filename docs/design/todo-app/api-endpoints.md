# API エンドポイント仕様

## 概要

Todo Web Appは現在Local Storage完結型のアプリケーションですが、将来的なサーバーサイド拡張を想定したAPI設計を含んでいます。この文書では内部の抽象化API（StorageService）とREST API（将来実装）の両方について説明します。

## 内部API（StorageService）

### 基本情報

- **ベースパス**: なし（ローカル関数呼び出し）
- **データ形式**: TypeScript Interface
- **認証**: なし（ローカルストレージ）
- **エラーハンドリング**: Promise reject / try-catch

### 共通レスポンス形式

```typescript
// 成功時
Promise<T>

// エラー時
Promise.reject(Error)
```

---

## タスク管理API

### 1. 全タスク取得

**メソッド**: `getAllTasks()`  
**戻り値**: `Promise<Task[]>`

```typescript
// 使用例
const tasks = await taskService.getAllTasks();

// レスポンス例
[
  {
    id: "123e4567-e89b-12d3-a456-426614174000",
    title: "プロジェクト企画書作成",
    description: "Q1の新プロジェクト企画書を作成する",
    status: "pending",
    priority: "high",
    category: "work",
    dueDate: new Date("2024-02-15T17:00:00+09:00"),
    createdAt: new Date("2024-01-15T09:00:00+09:00"),
    updatedAt: new Date("2024-01-15T09:00:00+09:00"),
    completedAt: null
  }
]
```

### 2. タスク詳細取得

**メソッド**: `getTaskById(id: string)`  
**戻り値**: `Promise<Task | null>`

```typescript
// 使用例
const task = await taskService.getTaskById("123e4567-e89b-12d3-a456-426614174000");

// レスポンス例（存在する場合）
{
  id: "123e4567-e89b-12d3-a456-426614174000",
  title: "プロジェクト企画書作成",
  // ... 他のフィールド
}

// レスポンス例（存在しない場合）
null
```

### 3. 新規タスク作成

**メソッド**: `createTask(input: CreateTaskInput)`  
**戻り値**: `Promise<Task>`

```typescript
// リクエスト例
const input: CreateTaskInput = {
  title: "新しいタスク",
  description: "タスクの説明",
  priority: "medium",
  category: "work",
  dueDate: new Date("2024-02-20T17:00:00+09:00")
};

const newTask = await taskService.createTask(input);

// レスポンス例
{
  id: "generated-uuid",
  title: "新しいタスク",
  description: "タスクの説明",
  status: "pending",
  priority: "medium",
  category: "work",
  dueDate: new Date("2024-02-20T17:00:00+09:00"),
  createdAt: new Date(),
  updatedAt: new Date(),
  completedAt: null
}
```

### 4. タスク更新

**メソッド**: `updateTask(id: string, input: UpdateTaskInput)`  
**戻り値**: `Promise<Task>`

```typescript
// リクエスト例
const input: UpdateTaskInput = {
  title: "更新されたタスク",
  priority: "high"
};

const updatedTask = await taskService.updateTask("123e4567-e89b-12d3-a456-426614174000", input);

// レスポンス例
{
  id: "123e4567-e89b-12d3-a456-426614174000",
  title: "更新されたタスク",
  priority: "high",
  updatedAt: new Date(),
  // ... 他のフィールドは既存値維持
}
```

### 5. タスク削除

**メソッド**: `deleteTask(id: string)`  
**戻り値**: `Promise<void>`

```typescript
// 使用例
await taskService.deleteTask("123e4567-e89b-12d3-a456-426614174000");

// 成功時: void（戻り値なし）
// 失敗時: Promise reject
```

### 6. ステータス切り替え

**メソッド**: `toggleTaskStatus(id: string)`  
**戻り値**: `Promise<Task>`

```typescript
// 使用例
const updatedTask = await taskService.toggleTaskStatus("123e4567-e89b-12d3-a456-426614174000");

// レスポンス例（pending → completed）
{
  id: "123e4567-e89b-12d3-a456-426614174000",
  status: "completed",
  completedAt: new Date(),
  updatedAt: new Date(),
  // ... 他のフィールド
}
```

### 7. タスク検索

**メソッド**: `searchTasks(query: string)`  
**戻り値**: `Promise<Task[]>`

```typescript
// 使用例
const results = await taskService.searchTasks("プロジェクト");

// レスポンス例
[
  {
    id: "123e4567-e89b-12d3-a456-426614174000",
    title: "プロジェクト企画書作成",
    // ... マッチしたタスクのリスト
  }
]
```

### 8. フィルター適用

**メソッド**: `filterTasks(filter: FilterState)`  
**戻り値**: `Promise<Task[]>`

```typescript
// リクエスト例
const filter: FilterState = {
  type: "priority",
  priority: "high"
};

const filteredTasks = await taskService.filterTasks(filter);

// レスポンス例
[
  // high priority のタスクのみ
]
```

---

## ストレージAPI

### 1. データ保存

**メソッド**: `save<T>(key: string, data: T)`  
**戻り値**: `Promise<void>`

```typescript
// 使用例
await storageService.save('tasks', tasksArray);
```

### 2. データ読み込み

**メソッド**: `load<T>(key: string)`  
**戻り値**: `Promise<T | null>`

```typescript
// 使用例
const tasks = await storageService.load<Task[]>('tasks');
```

### 3. データ削除

**メソッド**: `remove(key: string)`  
**戻り値**: `Promise<void>`

```typescript
// 使用例
await storageService.remove('tasks');
```

### 4. 全データクリア

**メソッド**: `clear()`  
**戻り値**: `Promise<void>`

```typescript
// 使用例
await storageService.clear();
```

### 5. ストレージ可用性チェック

**メソッド**: `isAvailable()`  
**戻り値**: `boolean`

```typescript
// 使用例
if (storageService.isAvailable()) {
  // ストレージ使用可能
}
```

### 6. ストレージ情報取得

**メソッド**: `getStorageInfo()`  
**戻り値**: `Promise<StorageInfo>`

```typescript
// 使用例
const info = await storageService.getStorageInfo();

// レスポンス例
{
  used: 1024000,      // 1MB
  available: 4194304, // 4MB
  total: 5242880      // 5MB
}
```

---

## バリデーションAPI

### 1. タスク作成入力検証

**メソッド**: `validateCreateTask(input: CreateTaskInput)`  
**戻り値**: `ValidationResult`

```typescript
// 使用例
const result = validationService.validateCreateTask({
  title: "",
  priority: "high"
});

// レスポンス例（エラーあり）
{
  isValid: false,
  errors: [
    {
      field: "title",
      message: "タイトルは必須です",
      code: "REQUIRED"
    }
  ]
}
```

### 2. タスク更新入力検証

**メソッド**: `validateUpdateTask(input: UpdateTaskInput)`  
**戻り値**: `ValidationResult`

### 3. タイトル検証

**メソッド**: `validateTitle(title: string)`  
**戻り値**: `ValidationResult`

### 4. 期限日検証

**メソッド**: `validateDueDate(date: Date)`  
**戻り値**: `ValidationResult`

---

## 将来のREST API設計

### 基本情報

- **ベースURL**: `https://api.todoapp.com/v1`
- **認証**: Bearer Token (JWT)
- **Content-Type**: `application/json`
- **文字エンコーディング**: UTF-8

### 共通レスポンス形式

```json
{
  "success": true,
  "data": { ... },
  "error": null,
  "meta": {
    "requestId": "req_123",
    "timestamp": "2024-01-20T10:00:00Z",
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 150,
      "totalPages": 3
    }
  }
}
```

### エラーレスポンス形式

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "入力値が無効です",
    "details": {
      "field": "title",
      "reason": "タイトルは必須です"
    }
  },
  "meta": {
    "requestId": "req_123",
    "timestamp": "2024-01-20T10:00:00Z"
  }
}
```

---

## 認証API（将来実装）

### 1. ログイン

**エンドポイント**: `POST /auth/login`

```json
// リクエスト
{
  "email": "user@example.com",
  "password": "password123"
}

// レスポンス
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "refresh_token_here",
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "name": "ユーザー名"
    },
    "expiresIn": 3600
  }
}
```

### 2. ログアウト

**エンドポイント**: `POST /auth/logout`

```json
// リクエスト
{
  "refreshToken": "refresh_token_here"
}

// レスポンス
{
  "success": true,
  "data": {
    "message": "ログアウトしました"
  }
}
```

### 3. トークンリフレッシュ

**エンドポイント**: `POST /auth/refresh`

```json
// リクエスト
{
  "refreshToken": "refresh_token_here"
}

// レスポンス
{
  "success": true,
  "data": {
    "token": "new_access_token",
    "expiresIn": 3600
  }
}
```

---

## タスクAPI（将来実装）

### 1. タスク一覧取得

**エンドポイント**: `GET /tasks`  
**認証**: 必須

**クエリパラメータ**:
- `page`: ページ番号（デフォルト: 1）
- `limit`: 1ページあたりの件数（デフォルト: 50, 最大: 200）
- `status`: フィルター（pending, completed）
- `priority`: 優先度フィルター（low, medium, high）
- `category`: カテゴリフィルター
- `search`: 検索クエリ
- `sort`: ソートフィールド（createdAt, updatedAt, dueDate, priority, title）
- `order`: ソート順序（asc, desc）

```bash
# 使用例
GET /tasks?page=1&limit=20&status=pending&priority=high&sort=dueDate&order=asc

# レスポンス
{
  "success": true,
  "data": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "title": "プロジェクト企画書作成",
      "description": "Q1の新プロジェクト企画書を作成する",
      "status": "pending",
      "priority": "high",
      "category": "work",
      "dueDate": "2024-02-15T17:00:00+09:00",
      "createdAt": "2024-01-15T09:00:00+09:00",
      "updatedAt": "2024-01-15T09:00:00+09:00",
      "completedAt": null
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "totalPages": 3
    }
  }
}
```

### 2. タスク詳細取得

**エンドポイント**: `GET /tasks/:id`  
**認証**: 必須

```bash
# 使用例
GET /tasks/123e4567-e89b-12d3-a456-426614174000

# レスポンス
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "title": "プロジェクト企画書作成",
    // ... 他のフィールド
  }
}
```

### 3. 新規タスク作成

**エンドポイント**: `POST /tasks`  
**認証**: 必須

```json
// リクエスト
{
  "title": "新しいタスク",
  "description": "タスクの説明",
  "priority": "medium",
  "category": "work",
  "dueDate": "2024-02-20T17:00:00+09:00"
}

// レスポンス
{
  "success": true,
  "data": {
    "id": "generated-uuid",
    "title": "新しいタスク",
    "description": "タスクの説明",
    "status": "pending",
    "priority": "medium",
    "category": "work",
    "dueDate": "2024-02-20T17:00:00+09:00",
    "createdAt": "2024-01-20T10:00:00+09:00",
    "updatedAt": "2024-01-20T10:00:00+09:00",
    "completedAt": null
  }
}
```

### 4. タスク更新

**エンドポイント**: `PUT /tasks/:id`  
**認証**: 必須

```json
// リクエスト
{
  "title": "更新されたタスク",
  "priority": "high"
}

// レスポンス
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "title": "更新されたタスク",
    "priority": "high",
    "updatedAt": "2024-01-20T10:05:00+09:00",
    // ... 他のフィールド
  }
}
```

### 5. タスク削除

**エンドポイント**: `DELETE /tasks/:id`  
**認証**: 必須

```bash
# 使用例
DELETE /tasks/123e4567-e89b-12d3-a456-426614174000

# レスポンス
{
  "success": true,
  "data": {
    "message": "タスクを削除しました"
  }
}
```

### 6. タスクステータス変更

**エンドポイント**: `PATCH /tasks/:id/status`  
**認証**: 必須

```json
// リクエスト
{
  "status": "completed"
}

// レスポンス
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "status": "completed",
    "completedAt": "2024-01-20T10:10:00+09:00",
    "updatedAt": "2024-01-20T10:10:00+09:00"
  }
}
```

### 7. 一括操作

**エンドポイント**: `POST /tasks/batch`  
**認証**: 必須

```json
// リクエスト
{
  "operation": "delete",
  "taskIds": [
    "123e4567-e89b-12d3-a456-426614174000",
    "456e7890-e89b-12d3-a456-426614174001"
  ]
}

// レスポンス
{
  "success": true,
  "data": {
    "processedCount": 2,
    "errors": []
  }
}
```

---

## 統計API（将来実装）

### 1. タスク統計取得

**エンドポイント**: `GET /statistics/tasks`  
**認証**: 必須

```bash
# レスポンス
{
  "success": true,
  "data": {
    "totalTasks": 150,
    "pendingTasks": 45,
    "completedTasks": 105,
    "overdueTasks": 5,
    "highPriorityTasks": 20,
    "mediumPriorityTasks": 60,
    "lowPriorityTasks": 70,
    "avgCompletionDays": 3.2,
    "completionRate": 0.7,
    "categoriesBreakdown": {
      "work": 80,
      "personal": 40,
      "shopping": 20,
      "health": 10
    }
  }
}
```

### 2. 期間別統計

**エンドポイント**: `GET /statistics/period`  
**認証**: 必須

**クエリパラメータ**:
- `period`: 期間（day, week, month, year）
- `start`: 開始日（YYYY-MM-DD）
- `end`: 終了日（YYYY-MM-DD）

---

## エラーコード一覧

| コード | 説明 | HTTPステータス |
|--------|------|----------------|
| VALIDATION_ERROR | 入力値検証エラー | 400 |
| UNAUTHORIZED | 認証エラー | 401 |
| FORBIDDEN | 権限不足 | 403 |
| NOT_FOUND | リソースが見つからない | 404 |
| CONFLICT | データ競合 | 409 |
| RATE_LIMIT_EXCEEDED | レート制限超過 | 429 |
| INTERNAL_ERROR | サーバー内部エラー | 500 |
| SERVICE_UNAVAILABLE | サービス利用不可 | 503 |

---

## レート制限（将来実装）

- **認証済みユーザー**: 1000 requests/hour
- **認証前**: 100 requests/hour
- **一括操作**: 10 requests/minute

レスポンスヘッダー:
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1642684800
```

---

## Webhook（将来実装）

### イベント一覧

- `task.created`: タスク作成時
- `task.updated`: タスク更新時
- `task.deleted`: タスク削除時
- `task.status_changed`: ステータス変更時

### Webhook設定

**エンドポイント**: `POST /webhooks`

```json
{
  "url": "https://your-app.com/webhook",
  "events": ["task.created", "task.updated"],
  "secret": "webhook_secret"
}
```

---

## SDK使用例（将来実装）

### JavaScript SDK

```javascript
import { TodoClient } from '@todoapp/sdk';

const client = new TodoClient({
  apiKey: 'your-api-key',
  baseURL: 'https://api.todoapp.com/v1'
});

// タスク作成
const task = await client.tasks.create({
  title: '新しいタスク',
  priority: 'high'
});

// タスク一覧取得
const tasks = await client.tasks.list({
  status: 'pending',
  limit: 20
});

// タスク更新
await client.tasks.update(task.id, {
  title: '更新されたタスク'
});
```

### TypeScript SDK

```typescript
import { TodoClient, CreateTaskInput } from '@todoapp/sdk';

const client = new TodoClient({
  apiKey: process.env.TODO_API_KEY!,
  baseURL: 'https://api.todoapp.com/v1'
});

const createTask = async (input: CreateTaskInput) => {
  try {
    const task = await client.tasks.create(input);
    return task;
  } catch (error) {
    console.error('タスク作成エラー:', error);
    throw error;
  }
};
```