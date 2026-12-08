export type SSHSessionStatus =
  | "recording"
  | "completed"
  | "interrupted"
  | "failed";

export interface SSHSession {
  id: string;
  peer_id: string;
  peer_name: string;
  peer_ip: string;
  source_peer_id: string;
  source_peer_name: string;
  source_peer_ip: string;
  user_id: string;
  user_name: string;
  user_email: string;
  os_username: string;
  started_at: string;
  ended_at?: string | null;
  exit_code?: number | null;
  cols: number;
  rows: number;
  status: SSHSessionStatus;
}

export const SSH_SESSIONS_URL = "/ssh-recording/sessions";
export const SSH_RECORDING_SETTINGS_URL = "/ssh-recording/settings";
