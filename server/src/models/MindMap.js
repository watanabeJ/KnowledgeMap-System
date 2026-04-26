const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  url: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    default: 0
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const linkSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  url: {
    type: String,
    required: true
  }
}, { _id: false });

const contentSchema = new mongoose.Schema({
  text: {
    type: String,
    default: ''
  },
  files: {
    type: [fileSchema],
    default: []
  },
  links: {
    type: [linkSchema],
    default: []
  }
}, { _id: false });

const nodeSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true,
    default: 'New Node'
  },
  content: {
    type: contentSchema,
    default: {
      text: '',
      files: [],
      links: []
    }
  },
  position: {
    x: {
      type: Number,
      default: 0
    },
    y: {
      type: Number,
      default: 0
    }
  },
  children: {
    type: [String],
    default: []
  }
}, { _id: false });

const mindMapSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'MindMap must belong to a user']
  },
  title: {
    type: String,
    required: [true, 'MindMap title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: ''
  },
  nodes: {
    type: Map,
    of: nodeSchema,
    default: {}
  },
  rootNodeId: {
    type: String,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

mindMapSchema.index({ userId: 1, createdAt: -1 });
mindMapSchema.index({ userId: 1, title: 'text' });

mindMapSchema.pre('save', function(next) {
  if (!this.rootNodeId && this.nodes.size === 0) {
    const rootId = `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    this.nodes.set(rootId, {
      id: rootId,
      title: this.title || 'Root',
      content: {
        text: '',
        files: [],
        links: []
      },
      position: { x: 400, y: 300 },
      children: []
    });
    this.rootNodeId = rootId;
  }
  next();
});

module.exports = mongoose.model('MindMap', mindMapSchema);
