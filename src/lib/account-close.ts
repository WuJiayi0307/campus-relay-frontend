/**
 * 账号注销
 * ------------------------------------------------------------
 * 依据 framework/user-privacy/miniprogram-intro.md：
 *   隐私指引需包含「用户权益」板块，并说明用户可通过
 *   「通知开发者删除」路径撤回，开发者承诺收到通知后删除信息。
 *
 * 平台规则：
 *   · 注销后，本机保存的账号资料、登录态与个人信息立即清除
 *   · 账号存续期间产生且已完成的委托、接单、评价与信誉记录，
 *     属于「履行法定义务与处理历史纠纷」所需，按隐私指引的
 *     保存期限（2 年）保留，注销满 6 个月后由服务端删除或匿名化
 *   · 有进行中的委托、未处理的申诉或联系方式申请时，暂不能注销
 *
 * 小程序端有一份等价实现：miniprogram/utils/account-close.js
 * 两侧规则保持一致，改动请同步。
 */

import { api, errorText } from "./backend-api";
import { readBackendState } from "./backend-data";

/* ---------- 注销前的状态检查 ---------- */

export interface CloseAccountBlocker {
  /** 阻塞原因（中文） */
  reason: string;
}

export interface CloseAccountState {
  /** 是否可以注销 */
  canClose: boolean;
  /** 阻塞项 */
  blockers: CloseAccountBlocker[];
  /** 进行中的委托数 */
  runningTasks: number;
  /** 未处理的申诉数 */
  pendingAppeals: number;
  /** 未处理的联系方式申请数 */
}

/**
 * 检查某账号当前是否可以注销。
 *
 * @param studentId 用户主码
 */
export function checkCloseAccount(studentId?: string | null): CloseAccountState {
  const owner = readBackendState().account;
  const state = owner?.student_id === studentId ? owner?.close_state : undefined;
  return state ?? { canClose: true, blockers: [], runningTasks: 0, pendingAppeals: 0 };
}

/* ---------- 执行注销 ---------- */

export interface CloseAccountResult {
  ok: boolean;
  error?: string;
  /** 已清除的项目说明 */
  cleared?: string[];
}

/**
 * 执行注销。
 *
 * 清除内容：
 *   1. 本机注册表中的账号资料（含联系方式与密码哈希）
 *   2. 登录态
 *   3. 该账号在操作记录中的个人信息（评价内容、联系方式申请的消息等）
 *
 * 不清除（按保存期限保留，服务端到期后删除或匿名化）：
 *   已完成委托、接单记录、信誉流水 —— 这些是履约与争议追溯所需的记录
 */
export async function closeAccount(studentId?: string | null): Promise<CloseAccountResult> {
  if (!studentId) return { ok: false, error: "未登录" };
  try {
    await api("/me/close", { body: {}, write: true });
    return { ok: true };
  } catch (error) { return { ok: false, error: errorText(error) }; }
}
