
const router = require('express').Router();
const auth = require('../middleware/auth');
const Task = require('../models/Task');

router.use(auth);

// ADD TASK
router.post('/', async (req, res) => {
  try {
    const task = await Task.create({
      ...req.body,
      userId: req.userId
    });

    const io = req.app.get('io');
    io.to(req.userId.toString()).emit('task-added', task);

    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET TASKS
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({
      userId: req.userId
    }).sort({ createdAt: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// UPDATE TASK
router.put('/:id', async (req, res) => {
  try {
    const {
      title,
      description,
      status,
      priority,
      dueDate
    } = req.body || {};

    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.userId
      },
      {
        title,
        description,
        status,
        priority,
        dueDate
      },
      {
        returnDocument: 'after',
        runValidators: true
      }
    );

    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    const io = req.app.get('io');
    io.to(req.userId.toString()).emit('task-updated', task);

    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE TASK
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    const io = req.app.get('io');

    io.to(req.userId.toString()).emit('task-deleted', {
      id: req.params.id
    });

    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
