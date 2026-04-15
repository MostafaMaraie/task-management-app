const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Task = require('../models/Task');
const Board = require('../models/Board');
const { protect } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();
router.use(protect);

// Helper: verify user has access to the board
const verifyBoardAccess = async (boardId, userId) => {
  const board = await Board.findById(boardId);
  if (!board) return null;
  const isOwner = board.owner.toString() === userId.toString();
  const isMember = board.members.some((m) => m.user.toString() === userId.toString());
  return isOwner || isMember ? board : false;
};

// @route  GET /api/tasks
// @desc   Get tasks by board, with optional filters
// @access Private
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { boardId, status, priority, assignee, search, page = 1, limit = 50 } = req.query;

    if (!boardId) {
      return res.status(400).json({ success: false, message: 'boardId is required' });
    }

    const access = await verifyBoardAccess(boardId, req.user._id);
    if (access === null) return res.status(404).json({ success: false, message: 'Board not found' });
    if (access === false) return res.status(403).json({ success: false, message: 'Access denied' });

    const filter = { board: boardId };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignee) filter.assignees = assignee;
    if (search) filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('assignees', 'name email avatar')
        .populate('createdBy', 'name email avatar')
        .sort({ position: 1, createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Task.countDocuments(filter),
    ]);

    res.json({ success: true, count: tasks.length, total, tasks });
  })
);

// @route  POST /api/tasks
// @desc   Create a task
// @access Private
router.post(
  '/',
  [body('title').trim().notEmpty().withMessage('Task title is required'),
   body('boardId').notEmpty().withMessage('boardId is required')],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { boardId, title, description, status, priority, dueDate, assignees, labels } = req.body;

    const access = await verifyBoardAccess(boardId, req.user._id);
    if (access === null) return res.status(404).json({ success: false, message: 'Board not found' });
    if (access === false) return res.status(403).json({ success: false, message: 'Access denied' });

    // Position at the end of chosen status column
    const lastTask = await Task.findOne({ board: boardId, status: status || 'To Do' }).sort({ position: -1 });
    const position = lastTask ? lastTask.position + 1 : 0;

    const task = await Task.create({
      title,
      description,
      status: status || 'To Do',
      priority: priority || 'medium',
      board: boardId,
      createdBy: req.user._id,
      assignees: assignees || [],
      dueDate,
      labels: labels || [],
      position,
    });

    await task.populate([
      { path: 'assignees', select: 'name email avatar' },
      { path: 'createdBy', select: 'name email avatar' },
    ]);

    res.status(201).json({ success: true, task });
  })
);

// @route  GET /api/tasks/:id
// @desc   Get a single task
// @access Private
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id)
      .populate('assignees', 'name email avatar')
      .populate('createdBy', 'name email avatar');

    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const access = await verifyBoardAccess(task.board, req.user._id);
    if (!access) return res.status(403).json({ success: false, message: 'Access denied' });

    res.json({ success: true, task });
  })
);

// @route  PUT /api/tasks/:id
// @desc   Update a task
// @access Private
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const access = await verifyBoardAccess(task.board, req.user._id);
    if (!access) return res.status(403).json({ success: false, message: 'Access denied' });

    const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate', 'assignees', 'labels', 'position', 'checklist'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    });

    await task.save();
    await task.populate([
      { path: 'assignees', select: 'name email avatar' },
      { path: 'createdBy', select: 'name email avatar' },
    ]);

    res.json({ success: true, task });
  })
);

// @route  DELETE /api/tasks/:id
// @desc   Delete a task
// @access Private
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const access = await verifyBoardAccess(task.board, req.user._id);
    if (!access) return res.status(403).json({ success: false, message: 'Access denied' });

    await task.deleteOne();
    res.json({ success: true, message: 'Task deleted' });
  })
);

// @route  PUT /api/tasks/:id/checklist/:itemId
// @desc   Toggle checklist item
// @access Private
router.put(
  '/:id/checklist/:itemId',
  asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const access = await verifyBoardAccess(task.board, req.user._id);
    if (!access) return res.status(403).json({ success: false, message: 'Access denied' });

    const item = task.checklist.id(req.params.itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Checklist item not found' });

    item.completed = !item.completed;
    await task.save();
    res.json({ success: true, task });
  })
);

module.exports = router;
