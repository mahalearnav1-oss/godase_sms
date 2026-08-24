import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/apiResponse.js';
import { NoticeCategory, NoticeAudience, NoticePriority, NoticeStatus } from '../models/notice.model.js';

const VALID_CATEGORIES: NoticeCategory[] = ['general', 'academic', 'examination', 'attendance', 'event'];
const VALID_AUDIENCES: NoticeAudience[] = ['all', 'students', 'teachers'];
const VALID_PRIORITIES: NoticePriority[] = ['normal', 'important', 'urgent'];
const VALID_STATUSES: NoticeStatus[] = ['draft', 'published', 'archived'];

export function validateCreateNotice(req: Request, res: Response, next: NextFunction): void {
  const { title, content, category, priority, target_audience, audience, status } = req.body;
  const resolvedAudience = target_audience || audience;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    res.status(400).json({
      success: false,
      message: 'Notice title is required',
    } satisfies ApiResponse<null>);
    return;
  }

  if (title.trim().length > 200) {
    res.status(400).json({
      success: false,
      message: 'Notice title cannot exceed 200 characters',
    } satisfies ApiResponse<null>);
    return;
  }

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    res.status(400).json({
      success: false,
      message: 'Notice content is required',
    } satisfies ApiResponse<null>);
    return;
  }

  if (category !== undefined && !VALID_CATEGORIES.includes(category)) {
    res.status(400).json({
      success: false,
      message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`,
    } satisfies ApiResponse<null>);
    return;
  }

  if (!resolvedAudience || !VALID_AUDIENCES.includes(resolvedAudience)) {
    res.status(400).json({
      success: false,
      message: `Invalid audience. Must be one of: ${VALID_AUDIENCES.join(', ')}`,
    } satisfies ApiResponse<null>);
    return;
  }

  if (!priority || !VALID_PRIORITIES.includes(priority)) {
    res.status(400).json({
      success: false,
      message: `Invalid priority. Must be one of: ${VALID_PRIORITIES.join(', ')}`,
    } satisfies ApiResponse<null>);
    return;
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    res.status(400).json({
      success: false,
      message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
    } satisfies ApiResponse<null>);
    return;
  }

  next();
}

export function validateUpdateNotice(req: Request, res: Response, next: NextFunction): void {
  const { title, content, category, priority, target_audience, audience, status } = req.body;
  const resolvedAudience = target_audience || audience;

  if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0 || title.trim().length > 200)) {
    res.status(400).json({
      success: false,
      message: 'Title must be a non-empty string under 200 characters',
    } satisfies ApiResponse<null>);
    return;
  }

  if (content !== undefined && (typeof content !== 'string' || content.trim().length === 0)) {
    res.status(400).json({
      success: false,
      message: 'Content cannot be empty',
    } satisfies ApiResponse<null>);
    return;
  }

  if (category !== undefined && !VALID_CATEGORIES.includes(category)) {
    res.status(400).json({
      success: false,
      message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`,
    } satisfies ApiResponse<null>);
    return;
  }

  if (resolvedAudience !== undefined && !VALID_AUDIENCES.includes(resolvedAudience)) {
    res.status(400).json({
      success: false,
      message: `Invalid audience. Must be one of: ${VALID_AUDIENCES.join(', ')}`,
    } satisfies ApiResponse<null>);
    return;
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    res.status(400).json({
      success: false,
      message: `Invalid priority. Must be one of: ${VALID_PRIORITIES.join(', ')}`,
    } satisfies ApiResponse<null>);
    return;
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    res.status(400).json({
      success: false,
      message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
    } satisfies ApiResponse<null>);
    return;
  }

  next();
}

export function validateNoticeStatus(req: Request, res: Response, next: NextFunction): void {
  const { status } = req.body;

  if (!status || !VALID_STATUSES.includes(status)) {
    res.status(400).json({
      success: false,
      message: `Valid status required (${VALID_STATUSES.join(', ')})`,
    } satisfies ApiResponse<null>);
    return;
  }

  next();
}
