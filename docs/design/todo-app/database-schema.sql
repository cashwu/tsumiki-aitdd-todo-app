-- ========================================
-- Todo App Local Storage Schema Design
-- ========================================
-- 
-- 注意: この設計はLocal Storageベースのアプリケーション用ですが、
-- 将来的なデータベース移行を想定したスキーマ設計を含んでいます。
-- 
-- Local Storage Implementation:
-- - JSON形式でのデータ保存
-- - キー：'todo_app_tasks', 'todo_app_settings', 'todo_app_ui_state'
-- - 値：以下のスキーマに基づくJSONオブジェクト
--

-- ========================================
-- Tasks Table Schema (for future DB migration)
-- ========================================

CREATE TABLE IF NOT EXISTS tasks (
    -- 基本フィールド
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(1000) NOT NULL,
    description TEXT,
    
    -- ステータス・分類
    status VARCHAR(20) NOT NULL DEFAULT 'pending' 
        CHECK (status IN ('pending', 'completed')),
    priority VARCHAR(10) 
        CHECK (priority IN ('low', 'medium', 'high')),
    category VARCHAR(20) 
        CHECK (category IN ('work', 'personal', 'shopping', 'health', 'other')),
    
    -- 日時フィールド
    due_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    -- メタデータ
    version INTEGER NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- 制約
    CONSTRAINT task_title_not_empty CHECK (trim(title) != ''),
    CONSTRAINT task_title_length CHECK (length(title) <= 1000),
    CONSTRAINT task_description_length CHECK (length(description) <= 5000),
    CONSTRAINT completed_at_valid CHECK (
        (status = 'completed' AND completed_at IS NOT NULL) OR
        (status = 'pending' AND completed_at IS NULL)
    )
);

-- ========================================
-- Settings Table Schema (for future use)
-- ========================================

CREATE TABLE IF NOT EXISTS user_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID, -- 将来のマルチユーザー対応
    
    -- UI設定
    dark_mode BOOLEAN NOT NULL DEFAULT FALSE,
    language VARCHAR(5) NOT NULL DEFAULT 'ja',
    items_per_page INTEGER NOT NULL DEFAULT 50 
        CHECK (items_per_page BETWEEN 10 AND 200),
    
    -- 機能設定
    notifications BOOLEAN NOT NULL DEFAULT TRUE,
    auto_save_interval INTEGER NOT NULL DEFAULT 30 
        CHECK (auto_save_interval BETWEEN 5 AND 300),
    
    -- 表示設定
    default_sort_field VARCHAR(20) NOT NULL DEFAULT 'createdAt'
        CHECK (default_sort_field IN ('createdAt', 'updatedAt', 'dueDate', 'priority', 'title')),
    default_sort_order VARCHAR(5) NOT NULL DEFAULT 'desc'
        CHECK (default_sort_order IN ('asc', 'desc')),
    default_filter VARCHAR(20) NOT NULL DEFAULT 'all'
        CHECK (default_filter IN ('all', 'pending', 'completed', 'priority', 'category', 'dueDate')),
    
    -- タイムスタンプ
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id)
);

-- ========================================
-- Indexes for Performance (future DB use)
-- ========================================

-- Tasks table indexes
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_tasks_category ON tasks(category) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at DESC) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_tasks_updated_at ON tasks(updated_at DESC) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_tasks_completed_at ON tasks(completed_at DESC) WHERE is_deleted = FALSE;

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_tasks_status_priority ON tasks(status, priority) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_tasks_status_created_at ON tasks(status, created_at DESC) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_tasks_category_status ON tasks(category, status) WHERE is_deleted = FALSE;

-- Text search index (for PostgreSQL full-text search)
CREATE INDEX IF NOT EXISTS idx_tasks_fulltext ON tasks 
    USING gin(to_tsvector('japanese', coalesce(title, '') || ' ' || coalesce(description, '')))
    WHERE is_deleted = FALSE;

-- ========================================
-- Local Storage JSON Schema Design
-- ========================================

-- Key: 'todo_app_tasks'
-- Value: JSON Array of Task objects
/*
{
  "tasks": [
    {
      "id": "uuid-string",
      "title": "タスクタイトル",
      "description": "タスクの詳細説明",
      "status": "pending" | "completed",
      "priority": "low" | "medium" | "high",
      "category": "work" | "personal" | "shopping" | "health" | "other",
      "dueDate": "2024-01-01T00:00:00.000Z" | null,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "completedAt": "2024-01-01T00:00:00.000Z" | null,
      "version": 1,
      "isDeleted": false
    }
  ],
  "metadata": {
    "version": "1.0.0",
    "lastSyncAt": "2024-01-01T00:00:00.000Z",
    "totalCount": 100,
    "schemaVersion": 1
  }
}
*/

-- Key: 'todo_app_settings'
-- Value: JSON Object of Settings
/*
{
  "ui": {
    "darkMode": false,
    "language": "ja",
    "itemsPerPage": 50,
    "sidebarOpen": true
  },
  "functionality": {
    "notifications": true,
    "autoSaveInterval": 30
  },
  "display": {
    "defaultSortField": "createdAt",
    "defaultSortOrder": "desc",
    "defaultFilter": "all"
  },
  "metadata": {
    "version": "1.0.0",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
*/

-- Key: 'todo_app_ui_state'
-- Value: JSON Object of UI State (session data)
/*
{
  "currentView": "list",
  "editingTaskId": null,
  "showDeleteDialog": false,
  "deleteTargetId": null,
  "showCreateForm": false,
  "filter": {
    "type": "all",
    "priority": null,
    "category": null,
    "dueDateRange": null
  },
  "sort": {
    "field": "createdAt",
    "order": "desc"
  },
  "searchQuery": "",
  "selectedTaskIds": [],
  "pagination": {
    "page": 1,
    "limit": 50
  }
}
*/

-- ========================================
-- Data Migration Schema (for future upgrades)
-- ========================================

CREATE TABLE IF NOT EXISTS schema_migrations (
    version VARCHAR(50) PRIMARY KEY,
    applied_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    description TEXT
);

-- ========================================
-- Stored Procedures/Functions (for future DB use)
-- ========================================

-- タスク作成関数
CREATE OR REPLACE FUNCTION create_task(
    p_title VARCHAR(1000),
    p_description TEXT DEFAULT NULL,
    p_priority VARCHAR(10) DEFAULT NULL,
    p_category VARCHAR(20) DEFAULT NULL,
    p_due_date TIMESTAMP WITH TIME ZONE DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
    task_id UUID;
BEGIN
    INSERT INTO tasks (title, description, priority, category, due_date)
    VALUES (p_title, p_description, p_priority, p_category, p_due_date)
    RETURNING id INTO task_id;
    
    RETURN task_id;
END;
$$ LANGUAGE plpgsql;

-- タスク更新関数
CREATE OR REPLACE FUNCTION update_task(
    p_id UUID,
    p_title VARCHAR(1000) DEFAULT NULL,
    p_description TEXT DEFAULT NULL,
    p_priority VARCHAR(10) DEFAULT NULL,
    p_category VARCHAR(20) DEFAULT NULL,
    p_due_date TIMESTAMP WITH TIME ZONE DEFAULT NULL
) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE tasks 
    SET 
        title = COALESCE(p_title, title),
        description = COALESCE(p_description, description),
        priority = COALESCE(p_priority, priority),
        category = COALESCE(p_category, category),
        due_date = COALESCE(p_due_date, due_date),
        updated_at = CURRENT_TIMESTAMP,
        version = version + 1
    WHERE id = p_id AND is_deleted = FALSE;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- タスクステータス切り替え関数
CREATE OR REPLACE FUNCTION toggle_task_status(p_id UUID) RETURNS BOOLEAN AS $$
DECLARE
    current_status VARCHAR(20);
    new_status VARCHAR(20);
    new_completed_at TIMESTAMP WITH TIME ZONE;
BEGIN
    SELECT status INTO current_status 
    FROM tasks 
    WHERE id = p_id AND is_deleted = FALSE;
    
    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;
    
    IF current_status = 'pending' THEN
        new_status := 'completed';
        new_completed_at := CURRENT_TIMESTAMP;
    ELSE
        new_status := 'pending';
        new_completed_at := NULL;
    END IF;
    
    UPDATE tasks 
    SET 
        status = new_status,
        completed_at = new_completed_at,
        updated_at = CURRENT_TIMESTAMP,
        version = version + 1
    WHERE id = p_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- タスク削除関数（ソフトデリート）
CREATE OR REPLACE FUNCTION delete_task(p_id UUID) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE tasks 
    SET 
        is_deleted = TRUE,
        updated_at = CURRENT_TIMESTAMP,
        version = version + 1
    WHERE id = p_id AND is_deleted = FALSE;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- タスク検索関数
CREATE OR REPLACE FUNCTION search_tasks(
    p_query TEXT,
    p_limit INTEGER DEFAULT 100,
    p_offset INTEGER DEFAULT 0
) RETURNS TABLE (
    id UUID,
    title VARCHAR(1000),
    description TEXT,
    status VARCHAR(20),
    priority VARCHAR(10),
    category VARCHAR(20),
    due_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    rank REAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        t.id,
        t.title,
        t.description,
        t.status,
        t.priority,
        t.category,
        t.due_date,
        t.created_at,
        t.updated_at,
        t.completed_at,
        ts_rank(
            to_tsvector('japanese', coalesce(t.title, '') || ' ' || coalesce(t.description, '')),
            plainto_tsquery('japanese', p_query)
        ) as rank
    FROM tasks t
    WHERE 
        t.is_deleted = FALSE
        AND (
            to_tsvector('japanese', coalesce(t.title, '') || ' ' || coalesce(t.description, ''))
            @@ plainto_tsquery('japanese', p_query)
            OR t.title ILIKE '%' || p_query || '%'
            OR t.description ILIKE '%' || p_query || '%'
        )
    ORDER BY rank DESC, t.updated_at DESC
    LIMIT p_limit OFFSET p_offset;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- Views for Common Queries
-- ========================================

-- アクティブタスク一覧ビュー
CREATE OR REPLACE VIEW active_tasks AS
SELECT 
    id,
    title,
    description,
    status,
    priority,
    category,
    due_date,
    created_at,
    updated_at,
    completed_at,
    CASE 
        WHEN due_date IS NOT NULL AND due_date < CURRENT_TIMESTAMP THEN 'overdue'
        WHEN due_date IS NOT NULL AND due_date <= CURRENT_TIMESTAMP + INTERVAL '1 day' THEN 'due_soon'
        ELSE 'normal'
    END as urgency
FROM tasks 
WHERE is_deleted = FALSE
ORDER BY 
    CASE priority
        WHEN 'high' THEN 1
        WHEN 'medium' THEN 2
        WHEN 'low' THEN 3
        ELSE 4
    END,
    due_date ASC NULLS LAST,
    created_at DESC;

-- タスク統計ビュー
CREATE OR REPLACE VIEW task_statistics AS
SELECT 
    COUNT(*) as total_tasks,
    COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_tasks,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_tasks,
    COUNT(CASE WHEN due_date IS NOT NULL AND due_date < CURRENT_TIMESTAMP THEN 1 END) as overdue_tasks,
    COUNT(CASE WHEN priority = 'high' THEN 1 END) as high_priority_tasks,
    COUNT(CASE WHEN priority = 'medium' THEN 1 END) as medium_priority_tasks,
    COUNT(CASE WHEN priority = 'low' THEN 1 END) as low_priority_tasks,
    AVG(EXTRACT(EPOCH FROM (COALESCE(completed_at, CURRENT_TIMESTAMP) - created_at))/86400) as avg_completion_days
FROM tasks 
WHERE is_deleted = FALSE;

-- ========================================
-- Triggers for Data Integrity
-- ========================================

-- updated_at自動更新トリガー
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tasks_updated_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_settings_updated_at
    BEFORE UPDATE ON user_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- Sample Data for Development
-- ========================================

-- 開発用サンプルデータ
INSERT INTO tasks (title, description, status, priority, category, due_date) VALUES
('プロジェクト企画書作成', 'Q1の新プロジェクト企画書を作成する', 'pending', 'high', 'work', '2024-02-15 17:00:00+09'),
('買い物リスト', '夕食の材料を購入する', 'pending', 'medium', 'shopping', '2024-01-20 18:00:00+09'),
('定期健康診断', '年次健康診断の予約を取る', 'pending', 'medium', 'health', '2024-02-01 09:00:00+09'),
('読書', '技術書を読む', 'completed', 'low', 'personal', NULL),
('週報作成', '今週の業務報告書を作成', 'completed', 'medium', 'work', '2024-01-19 17:00:00+09')
ON CONFLICT DO NOTHING;

-- デフォルト設定データ
INSERT INTO user_settings (dark_mode, language, items_per_page, notifications, auto_save_interval) VALUES
(FALSE, 'ja', 50, TRUE, 30)
ON CONFLICT (user_id) DO NOTHING;

-- ========================================
-- Local Storage Implementation Notes
-- ========================================

/*
Local Storage実装時の考慮事項:

1. データ容量制限
   - 通常のブラウザ: 5-10MB
   - 推奨最大タスク数: 10,000件
   - 1タスクあたり平均サイズ: 500bytes

2. データ整合性
   - JSON Schema Validation実装
   - Version管理でのマイグレーション対応
   - Backup/Restore機能

3. パフォーマンス最適化
   - 差分更新による部分保存
   - インデックス作成でのフィルタリング高速化
   - 仮想スクロールでの大量データ表示

4. 将来のDB移行対応
   - UUID使用によるID競合回避
   - 正規化されたスキーマ設計
   - データエクスポート/インポート機能

5. セキュリティ
   - XSS対策でのデータサニタイゼーション
   - 機密情報の除外
   - ローカルストレージ暗号化（オプション）
*/