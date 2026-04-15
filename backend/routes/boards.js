const express = require('express');
const { body, validationResult } = require('express-validator');
const Board = require('../models/Board');
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();
router.use(protect);

// Helper: check board access
const getBoardOrFail = async (boardId, userId, res) => {
  const board = await Board.findById(boardId).populate('members.user', 'name email avatar');
  if (!board) {
    res.status(404).json({ success: false, message: 'Board not found' });
    return null;
  }
  const isOwner = board.owner.toString() === userId.toString();
  const isMember = board.members.some((m) => m.user._id.toString() === userId.toString());
  if (!isOwner && !isMember) {
    res.status(403).json({ success: false, message: 'Access denied' });
    return null;
  }
  return board;
};

// @route  GET /api/boards
// @desc   Get all boards for current user
// @access Private
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const boards = await Board.find({
      $or: [{ owner: req.user._id }, { 'members.user': req.user._id }],
    })
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .sort({ updatedAt: -1 });

    res.json({ success: true, count: boards.length, boards });
  })
);

// @route  POST /api/boards
// @desc   Create a board
// @access Private
router.post(
  '/',
  [body('title').trim().notEmpty().withMessage('Board title is required')],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { title, description, color, columns } = req.body;
    const board = await Board.create({
      title,
      description,
      color,
      columns,
      owner: req.user._id,
    });

    await board.populate('owner', 'name email avatar');
    res.status(201).json({ success: true, board });
  })
);

// @route  GET /api/boards/:id
// @desc   Get a single board with its tasks
// @access Private
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const board = await getBoardOrFail(req.params.id, req.user._id, res);
    if (!board) return;

    await board.populate('owner', 'name email avatar');

    const tasks = await Task.find({ board: board._id })
      .populate('assignees', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ position: 1, createdAt: -1 });

    res.json({ success: true, board, tasks });
  })
);

// @route  PUT /api/boards/:id
// @desc   Update a board
// @access Private (owner only)
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ success: false, message: 'Board not found' });
    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the owner can update the board' });
    }

    const { title, description, color, columns } = req.body;
    if (title !== undefined) board.title = title;
    if (description !== undefined) board.description = description;
    if (color !== undefined) board.color = color;
    if (columns !== undefined) board.columns = columns;

    await board.save();
    await board.populate([
      { path: 'owner', select: 'name email avatar' },
      { path: 'members.user', select: 'name email avatar' },
    ]);

    res.json({ success: true, board });
  })
);

// @route  DELETE /api/boards/:id
// @desc   Delete a board and all its tasks
// @access Private (owner only)
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ success: false, message: 'Board not found' });
    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the owner can delete the board' });
    }

    await Task.deleteMany({ board: board._id });
    await board.deleteOne();

    res.json({ success: true, message: 'Board and all tasks deleted' });
  })
);

// @route  POST /api/boards/:id/members
// @desc   Add a member to a board
// @access Private (owner only)
router.post(
  '/:id/members',
  asyncHandler(async (req, res) => {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ success: false, message: 'Board not found' });
    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the owner can add members' });
    }

    const User = require('../models/User');
    const { email, role } = req.body;
    const memberUser = await User.findOne({ email });
    if (!memberUser) return res.status(404).json({ success: false, message: 'User not found' });

    const alreadyMember = board.members.some(
      (m) => m.user.toString() === memberUser._id.toString()
    );
    if (alreadyMember) {
      return res.status(400).json({ success: false, message: 'User is already a member' });
    }

    board.members.push({ user: memberUser._id, role: role || 'member' });
    await board.save();
    await board.populate('members.user', 'name email avatar');

    res.json({ success: true, board });
  })
);

// @route  DELETE /api/boards/:id/members/:userId
// @desc   Remove a member from a board
// @access Private (owner only)
router.delete(
  '/:id/members/:userId',
  asyncHandler(async (req, res) => {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ success: false, message: 'Board not found' });
    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the owner can remove members' });
    }

    board.members = board.members.filter(
      (m) => m.user.toString() !== req.params.userId
    );
    await board.save();

    res.json({ success: true, message: 'Member removed' });
  })
);

module.exports = router;
