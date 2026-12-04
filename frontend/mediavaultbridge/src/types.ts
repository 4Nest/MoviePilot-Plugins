export interface HostToast {
  success?: (msg: string) => void
  error?: (msg: string) => void
  warning?: (msg: string) => void
  info?: (msg: string) => void
}

export interface PathMappingItem {
  mp_prefix: string
  mv_cloud_prefix: string
  mv_strm_prefix: string
  storage: string
  enabled: boolean
}

export interface QuickPathPair {
  id: string
  name: string
  source_dir: string
  target_dir: string
  storage?: string
  auto?: boolean
}

export interface DriveInstance {
  slug: string
  name: string
  type?: string
  enabled?: boolean
  is_default?: boolean
  user_name?: string
  vip_name?: string
  vip_expire?: string
  space_total?: string
  space_used?: string
  space_remain?: string
  space_total_bytes?: number
  space_used_bytes?: number
}

export interface CloudGuardDrive {
  slug: string
  name: string
  type?: string
  enabled?: boolean
  vip_name?: string
  vip_expire?: string
  used_percent?: number
  qps_limit?: number
  requests_24h?: number
  errors_24h?: number
  rate_limit_24h?: number
  health?: string
  summary?: string
}

export interface CloudGuardOverview {
  summary?: {
    total_drives?: number
    paused_drives?: number
    risk_drives?: number
    total_bytes?: number
    used_bytes?: number
  }
  drives?: CloudGuardDrive[]
  risk?: {
    at_risk?: boolean
    paused_drives?: number
    risk_drives?: number
    reasons?: string[]
  }
}

export interface MonitorQueueItem {
  id?: string | number
  file_name?: string
  file_path?: string
  dest_path?: string
  source?: string
  status?: string
  delay_remaining?: number
  created_at?: string
}

export interface FailedUploadEvent {
  id: number
  file_name?: string
  file_path?: string
  dest_path?: string
  status?: string
  error?: string
  message?: string
  created_at?: string
  retry_category: 'retryable' | 'clear_lock_retry' | 'manual_confirm'
  retry_reason?: string
  auto_attempts: number
}

export interface PlayHealthItem {
  key: string
  media_name?: string
  cloud_path?: string
  storage_slug?: string
  reason?: string
  reason_label?: string
  hint?: string
  failures?: number
  last_at?: string
  last_client?: string
  strm_paths?: string[]
}

export interface CleanupInvalidItem {
  id?: string | number
  strm_path?: string
  source_path?: string
  cloud_path?: string
  reason?: string
  storage?: string
  [key: string]: any
}

export interface AuditIssueItem {
  id: string
  title?: string
  type?: string
  severity?: string
  path?: string
  strm_path?: string
  message?: string
  detail?: string
  created_at?: string
}

export interface BrowseDirItem {
  name: string
  path: string
  is_dir: boolean
}

export interface BridgeLogItem {
  id: string
  time: string
  category: string
  status: 'success' | 'warning' | 'error' | string
  summary: string
  detail?: string
}

export function formatBytes(bytes?: number | null): string {
  const num = Number(bytes || 0)
  if (!Number.isFinite(num) || num <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let idx = 0
  let val = num
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024
    idx += 1
  }
  return `${val.toFixed(val >= 100 ? 0 : 2)} ${units[idx]}`
}

export function formatNumber(num?: number | null): string {
  const val = Number(num || 0)
  if (!Number.isFinite(val)) return '0'
  return val.toLocaleString('zh-CN')
}
