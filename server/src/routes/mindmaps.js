const express = require('express');
const { body, validationResult, param } = require('express-validator');
const MindMap = require('../models/MindMap');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/', async (req, res, next) => {
  try {
    const mindmaps = await MindMap.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .select('title description createdAt updatedAt rootNodeId');

    res.status(200).json({
      success: true,
      count: mindmaps.length,
      data: mindmaps
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array().reduce((acc, err) => {
          acc[err.path] = err.msg;
          return acc;
        }, {})
      });
    }

    const { title, description } = req.body;

    const mindmap = await MindMap.create({
      userId: req.user._id,
      title,
      description: description || ''
    });

    res.status(201).json({
      success: true,
      message: 'MindMap created successfully',
      data: mindmap
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', [
  param('id')
    .isMongoId()
    .withMessage('Invalid MindMap ID')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array().reduce((acc, err) => {
          acc[err.path] = err.msg;
          return acc;
        }, {})
      });
    }

    const mindmap = await MindMap.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!mindmap) {
      return res.status(404).json({
        success: false,
        message: 'MindMap not found'
      });
    }

    res.status(200).json({
      success: true,
      data: mindmap
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', [
  param('id')
    .isMongoId()
    .withMessage('Invalid MindMap ID'),
  body('title')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array().reduce((acc, err) => {
          acc[err.path] = err.msg;
          return acc;
        }, {})
      });
    }

    const { title, description, nodes, rootNodeId } = req.body;

    const mindmap = await MindMap.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!mindmap) {
      return res.status(404).json({
        success: false,
        message: 'MindMap not found'
      });
    }

    if (title !== undefined) mindmap.title = title;
    if (description !== undefined) mindmap.description = description;
    if (nodes !== undefined) mindmap.nodes = nodes;
    if (rootNodeId !== undefined) mindmap.rootNodeId = rootNodeId;

    mindmap.updatedAt = Date.now();
    await mindmap.save();

    res.status(200).json({
      success: true,
      message: 'MindMap updated successfully',
      data: mindmap
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', [
  param('id')
    .isMongoId()
    .withMessage('Invalid MindMap ID')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array().reduce((acc, err) => {
          acc[err.path] = err.msg;
          return acc;
        }, {})
      });
    }

    const mindmap = await MindMap.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!mindmap) {
      return res.status(404).json({
        success: false,
        message: 'MindMap not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'MindMap deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
