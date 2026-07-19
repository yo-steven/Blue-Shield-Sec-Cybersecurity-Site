const express = require('express');
const axios = require('axios');
const session = require('express-session');
const bcrypt = require('bcrypt');
const path = require('path');
const bodyParser = require('body-parser');
const rateLimit = require('express-rate-limit');
const validator = require('validator');
const sanitizeHtml = require('sanitize-html');
const { MongoClient, ObjectId } = require('mongodb');
const nodemailer = require('nodemailer');
const cron = require('node-cron');

const app = express();

require('dotenv').config();

// MongoDB connection setup
const mongoUri = process.env.MongoDB_URI;

// Create a MongoDB client
const mongoClient = new MongoClient(mongoUri);

// Connect to MongoDB
async function connectToMongo() {
  try {
    await mongoClient.connect();
    console.log('Connected to MongoDB');
    global.db = mongoClient.db('BlueShieldSec');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
  }
}
connectToMongo();

// Middleware setup
app.use(express.static(path.join(__dirname, 'crossFile')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.json());

// Session middleware
app.use(session({
  secret: process.env.SESSION_SECRET || 'default_secret_change_in_production',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: process.env.NODE_ENV === 'production', 
    maxAge: 3600000 // 1 hour
  }
}));

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.isAuthenticated) {
    return next();
  }
  // Return 401 status for API routes
  if (req.path.startsWith('/api/admin/')) {
    return res.status(401).json({ success: false, error: 'Authentication required' });
  }
  return res.redirect('/admin/login');
};

// Public routes - Serve static files
app.use('/', express.static(path.join(__dirname, '0 - homePage')));
app.use('/projects', express.static(path.join(__dirname, '1 - projectsPage')));
app.use('/contact', express.static(path.join(__dirname, '2 - contactPage')));
app.use('/about', express.static(path.join(__dirname, '3 - aboutPage')));
app.use('/resources', express.static(path.join(__dirname, '4 - resourcesPage')));
app.use('/services', express.static(path.join(__dirname, '5 - servicesPage')));
app.use('/articles', express.static(path.join(__dirname, '6 - articlesPage')));

// Admin login route
app.use('/admin/login', express.static(path.join(__dirname, 'loginPage')));

// Protected admin routes
app.use('/admin', isAuthenticated, express.static(path.join(__dirname, 'adminPage')));

// Additional Pages
app.get('/thankYou', (req, res) => {
  res.sendFile(path.join(__dirname, 'crossFile', 'thankYou.html'));
});



// Rate limiter for server accesses
const authenticationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minute window
  max: 6, // limit each IP to 5 requests per window
  message: {
    success: false,
    error: 'Too many contact form submissions. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

//////////////////////
// Authentication API Routes
//////////////////////

// Admin login API
app.post('/api/admin/login', authenticationLimiter, async (req, res) => {
  const { password } = req.body;

  try {
    const isValid = password === process.env.adminPass;

    if (isValid) {
      req.session.isAuthenticated = true;
      return res.json({ success: true });
    } else {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Admin logout
app.get('/api/admin/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ success: false, error: 'Logout failed' });
    }
    res.redirect('/admin/login');
  });
});

//////////////////////
// Article Helper Functions
//////////////////////

// Get article collection from global DB
const getArticleCollection = () => {
  return global.db.collection('articles');
};

// Get deleted article collection from global DB
const getDeletedArticleCollection = () => {
  return global.db.collection('deletedArticles');
};

// Middleware to sanitize article data
const sanitizeArticleData = (req, res, next) => {
  const { title, content, author, thumbnailUrl } = req.body;

  // Basic sanitization for text fields
  req.sanitizedArticle = {
    title: sanitizeHtml(title || '', {
      allowedTags: [],
      allowedAttributes: {}
    }).trim(),

    author: sanitizeHtml(author || '', {
      allowedTags: [],
      allowedAttributes: {}
    }).trim(),

    thumbnailUrl: sanitizeHtml(thumbnailUrl || '', {
      allowedTags: [],
      allowedAttributes: {}
    }).trim(),

    // For content, allow certain HTML tags but sanitize for security
    content: sanitizeHtml(content || '', {
      allowedTags: sanitizeHtml.defaults.allowedTags.concat([
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'p', 'a', 'ul', 'ol',
        'nl', 'li', 'b', 'i', 'strong', 'em', 'strike', 'code', 'hr', 'br', 'div',
        'table', 'thead', 'caption', 'tbody', 'tr', 'th', 'td', 'pre', 'img', 'iframe'
      ]),
      allowedAttributes: {
        ...sanitizeHtml.defaults.allowedAttributes,
        a: ['href', 'name', 'target', 'rel'],
        img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'class'],
        iframe: ['src', 'width', 'height', 'frameborder', 'allow', 'allowfullscreen'],
        div: ['class', 'id', 'style'],
        span: ['class', 'id', 'style'],
        p: ['class', 'id', 'style'],
        h1: ['class', 'id', 'style'],
        h2: ['class', 'id', 'style'],
        h3: ['class', 'id', 'style'],
        h4: ['class', 'id', 'style'],
        h5: ['class', 'id', 'style'],
        h6: ['class', 'id', 'style']
      },
      allowedSchemes: ['http', 'https', 'mailto', 'tel']
    })
  };

  next();
};

// Validate required fields
const validateArticle = (req, res, next) => {
  const { title, content, author } = req.sanitizedArticle;

  if (!title) {
    return res.status(400).json({ success: false, error: 'Title is required' });
  }

  if (!content) {
    return res.status(400).json({ success: false, error: 'Content is required' });
  }

  if (!author) {
    return res.status(400).json({ success: false, error: 'Author is required' });
  }

  next();
};

//////////////////////
// Article API Routes
//////////////////////

// Get all articles (public)
app.get('/api/articles', async (req, res) => {
  try {
    const articles = await getArticleCollection().find().sort({ createdAt: -1 }).toArray();

    // For the public API, we'll truncate the content
    const truncatedArticles = articles.map(article => ({
      ...article,
      content: article.content.substring(0, 100) + (article.content.length > 100 ? '...' : '')
    }));

    res.json({ success: true, articles: truncatedArticles });
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({ success: false, error: 'Error fetching articles' });
  }
});

// Get single article by ID (public)
app.get('/api/articles/:id', async (req, res) => {
  try {
    const article = await getArticleCollection().findOne({ _id: new ObjectId(req.params.id) });

    if (!article) {
      return res.status(404).json({ success: false, error: 'Article not found' });
    }

    res.json({ success: true, article });
  } catch (error) {
    console.error('Error fetching article:', error);
    res.status(500).json({ success: false, error: 'Error fetching article' });
  }
});

// Get all articles (admin)
app.get('/api/admin/articles', isAuthenticated, async (req, res) => {
  try {
    const articles = await getArticleCollection().find().sort({ createdAt: -1 }).toArray();
    res.json({ success: true, articles });
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({ success: false, error: 'Error fetching articles' });
  }
});

// Create new article (admin only)
app.post('/api/admin/articles', isAuthenticated, sanitizeArticleData, validateArticle, async (req, res) => {
  try {
    const now = new Date();
    const newArticle = {
      ...req.sanitizedArticle,
      createdAt: now,
      updatedAt: now
    };

    const result = await getArticleCollection().insertOne(newArticle);
    res.status(201).json({ success: true, article: { ...newArticle, _id: result.insertedId } });
  } catch (error) {
    console.error('Error creating article:', error);
    res.status(500).json({ success: false, error: 'Error creating article' });
  }
});

// Update article (admin only)
app.put('/api/admin/articles/:id', isAuthenticated, sanitizeArticleData, validateArticle, async (req, res) => {
  try {
    const updatedArticle = {
      ...req.sanitizedArticle,
      updatedAt: new Date()
    };

    await getArticleCollection().updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: updatedArticle }
    );

    res.json({ success: true, article: { ...updatedArticle, _id: req.params.id } });
  } catch (error) {
    console.error('Error updating article:', error);
    res.status(500).json({ success: false, error: 'Error updating article' });
  }
});

// Delete article (admin only)
app.delete('/api/admin/articles/:id', isAuthenticated, async (req, res) => {
  try {
    // Get the article to be deleted
    const article = await getArticleCollection().findOne({ _id: new ObjectId(req.params.id) });

    if (!article) {
      return res.status(404).json({ success: false, error: 'Article not found' });
    }

    // Add deletion metadata
    const deletedArticle = {
      ...article,
      deletedAt: new Date(),
      scheduledPurgeAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days from now
    };

    // Move to deleted collection
    await getDeletedArticleCollection().insertOne(deletedArticle);

    // Remove from active collection
    await getArticleCollection().deleteOne({ _id: new ObjectId(req.params.id) });

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting article:', error);
    res.status(500).json({ success: false, error: 'Error deleting article' });
  }
});

// Get recently deleted articles (admin only)
app.get('/api/admin/deleted-articles', isAuthenticated, async (req, res) => {
  try {
    const deletedArticles = await getDeletedArticleCollection().find().sort({ deletedAt: -1 }).toArray();
    res.json({ success: true, articles: deletedArticles });
  } catch (error) {
    console.error('Error fetching deleted articles:', error);
    res.status(500).json({ success: false, error: 'Error fetching deleted articles' });
  }
});

// Restore deleted article (admin only)
app.post('/api/admin/restore-article/:id', isAuthenticated, async (req, res) => {
  try {
    // Get the deleted article
    const deletedArticle = await getDeletedArticleCollection().findOne({ _id: new ObjectId(req.params.id) });

    if (!deletedArticle) {
      return res.status(404).json({ success: false, error: 'Deleted article not found' });
    }

    // Remove deletion metadata
    const { deletedAt, scheduledPurgeAt, ...restoredArticle } = deletedArticle;

    // Add back to active collection
    await getArticleCollection().insertOne(restoredArticle);

    // Remove from deleted collection
    await getDeletedArticleCollection().deleteOne({ _id: new ObjectId(req.params.id) });

    res.json({ success: true });
  } catch (error) {
    console.error('Error restoring article:', error);
    res.status(500).json({ success: false, error: 'Error restoring article' });
  }
});

// Permanently delete a specific article (admin only)
app.delete('/api/admin/purge-article/:id', isAuthenticated, async (req, res) => {
  try {
    const result = await getDeletedArticleCollection().deleteOne({ _id: new ObjectId(req.params.id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, error: 'Article not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error purging article:', error);
    res.status(500).json({ success: false, error: 'Error purging article' });
  }
});

// Manually trigger purge of old deleted articles (admin only)
app.post('/api/admin/purge-deleted', isAuthenticated, async (req, res) => {
  try {
    const result = await getDeletedArticleCollection().deleteMany({
      scheduledPurgeAt: { $lt: new Date() }
    });

    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (error) {
    console.error('Error purging deleted articles:', error);
    res.status(500).json({ success: false, error: 'Error purging deleted articles' });
  }
});


// Schedule to purge old deleted articles
cron.schedule('0 0 * * *', async () => {
  try {
    console.log('Running scheduled task: Purging old deleted articles');
    const result = await getDeletedArticleCollection().deleteMany({
      scheduledPurgeAt: { $lt: new Date() }
    });
    console.log(`Purged ${result.deletedCount} old deleted articles`);
  } catch (error) {
    console.error('Error in scheduled purge task:', error);
  }
});

//////////////////////
// Resource Helper Functions
//////////////////////

// Get resource collection from global DB
const getResourceCollection = () => {
  return global.db.collection('resources');
};

// Get deleted resource collection from global DB
const getDeletedResourceCollection = () => {
  return global.db.collection('deletedResources');
};

// Middleware to sanitize resource data
const sanitizeResourceData = (req, res, next) => {
  const { title, description, downloadUrl, imageUrl } = req.body;

  // Basic sanitization for text fields
  req.sanitizedResource = {
    title: sanitizeHtml(title || '', {
      allowedTags: [],
      allowedAttributes: {}
    }).trim(),

    description: sanitizeHtml(description || '', {
      allowedTags: ['b', 'i', 'strong', 'em'],
      allowedAttributes: {}
    }).trim(),

    downloadUrl: sanitizeHtml(downloadUrl || '', {
      allowedTags: [],
      allowedAttributes: {}
    }).trim(),

    imageUrl: sanitizeHtml(imageUrl || '', {
      allowedTags: [],
      allowedAttributes: {}
    }).trim()
  };

  next();
};

// Validate required fields
const validateResource = (req, res, next) => {
  const { title, description, downloadUrl } = req.sanitizedResource;

  if (!title) {
    return res.status(400).json({ success: false, error: 'Title is required' });
  }

  if (!description) {
    return res.status(400).json({ success: false, error: 'Description is required' });
  }

  if (!downloadUrl) {
    return res.status(400).json({ success: false, error: 'Download URL is required' });
  }

  next();
};

//////////////////////
// Resource API Routes
//////////////////////

// Get all resources (public)
app.get('/api/resources', async (req, res) => {
  try {
    const resources = await getResourceCollection().find().sort({ createdAt: -1 }).toArray();
    res.json({ success: true, resources });
  } catch (error) {
    console.error('Error fetching resources:', error);
    res.status(500).json({ success: false, error: 'Error fetching resources' });
  }
});

// Get all resources (admin)
app.get('/api/admin/resources', isAuthenticated, async (req, res) => {
  try {
    const resources = await getResourceCollection().find().sort({ createdAt: -1 }).toArray();
    res.json({ success: true, resources });
  } catch (error) {
    console.error('Error fetching resources:', error);
    res.status(500).json({ success: false, error: 'Error fetching resources' });
  }
});

// Create new resource (admin only)
app.post('/api/admin/resources', isAuthenticated, sanitizeResourceData, validateResource, async (req, res) => {
  try {
    const now = new Date();
    const newResource = {
      ...req.sanitizedResource,
      createdAt: now,
      updatedAt: now
    };

    const result = await getResourceCollection().insertOne(newResource);
    res.status(201).json({ success: true, resource: { ...newResource, _id: result.insertedId } });
  } catch (error) {
    console.error('Error creating resource:', error);
    res.status(500).json({ success: false, error: 'Error creating resource' });
  }
});

// Update resource (admin only)
app.put('/api/admin/resources/:id', isAuthenticated, sanitizeResourceData, validateResource, async (req, res) => {
  try {
    const updatedResource = {
      ...req.sanitizedResource,
      updatedAt: new Date()
    };

    await getResourceCollection().updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: updatedResource }
    );

    res.json({ success: true, resource: { ...updatedResource, _id: req.params.id } });
  } catch (error) {
    console.error('Error updating resource:', error);
    res.status(500).json({ success: false, error: 'Error updating resource' });
  }
});

// Delete resource (admin only)
app.delete('/api/admin/resources/:id', isAuthenticated, async (req, res) => {
  try {
    // Get the resource to be deleted
    const resource = await getResourceCollection().findOne({ _id: new ObjectId(req.params.id) });

    if (!resource) {
      return res.status(404).json({ success: false, error: 'Resource not found' });
    }

    // Add deletion metadata
    const deletedResource = {
      ...resource,
      deletedAt: new Date(),
      scheduledPurgeAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days from now
    };

    // Move to deleted collection
    await getDeletedResourceCollection().insertOne(deletedResource);

    // Remove from active collection
    await getResourceCollection().deleteOne({ _id: new ObjectId(req.params.id) });

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting resource:', error);
    res.status(500).json({ success: false, error: 'Error deleting resource' });
  }
});

// Get recently deleted resources (admin only)
app.get('/api/admin/deleted-resources', isAuthenticated, async (req, res) => {
  try {
    const deletedResources = await getDeletedResourceCollection().find().sort({ deletedAt: -1 }).toArray();
    res.json({ success: true, resources: deletedResources });
  } catch (error) {
    console.error('Error fetching deleted resources:', error);
    res.status(500).json({ success: false, error: 'Error fetching deleted resources' });
  }
});

// Restore deleted resource (admin only)
app.post('/api/admin/restore-resource/:id', isAuthenticated, async (req, res) => {
  try {
    // Get the deleted resource
    const deletedResource = await getDeletedResourceCollection().findOne({ _id: new ObjectId(req.params.id) });

    if (!deletedResource) {
      return res.status(404).json({ success: false, error: 'Deleted resource not found' });
    }

    // Remove deletion metadata
    const { deletedAt, scheduledPurgeAt, ...restoredResource } = deletedResource;

    // Add back to active collection
    await getResourceCollection().insertOne(restoredResource);

    // Remove from deleted collection
    await getDeletedResourceCollection().deleteOne({ _id: new ObjectId(req.params.id) });

    res.json({ success: true });
  } catch (error) {
    console.error('Error restoring resource:', error);
    res.status(500).json({ success: false, error: 'Error restoring resource' });
  }
});

// Permanently delete a specific resource (admin only)
app.delete('/api/admin/purge-resource/:id', isAuthenticated, async (req, res) => {
  try {
    const result = await getDeletedResourceCollection().deleteOne({ _id: new ObjectId(req.params.id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, error: 'Resource not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error purging resource:', error);
    res.status(500).json({ success: false, error: 'Error purging resource' });
  }
});

// Manually trigger purge of old deleted resources (admin only)
app.post('/api/admin/purge-deleted-resources', isAuthenticated, async (req, res) => {
  try {
    const result = await getDeletedResourceCollection().deleteMany({
      scheduledPurgeAt: { $lt: new Date() }
    });

    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (error) {
    console.error('Error purging deleted resources:', error);
    res.status(500).json({ success: false, error: 'Error purging deleted resources' });
  }
});

// Scheduled task to purge deleted resources
cron.schedule('0 0 * * *', async () => {
  try {
    console.log('Running scheduled task: Purging old deleted resources');
    const result = await getDeletedResourceCollection().deleteMany({
      scheduledPurgeAt: { $lt: new Date() }
    });
    console.log(`Purged ${result.deletedCount} old deleted resources`);
  } catch (error) {
    console.error('Error in scheduled purge task for resources:', error);
  }
});





//////////////////////
// Email Configuration
//////////////////////

// Nodemailer configuration
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "exceeltrcode@gmail.com",
    pass: process.env.emailPassword,
  },
});

// Middleware to validate contact form data
const validateContactForm = (req, res, next) => {
  const { name, email, message } = req.body;

  // Sanitize the inputs
  const sanitizedName = sanitizeHtml(name?.trim() || '', {
    allowedTags: [],
    allowedAttributes: {}
  });

  const sanitizedEmail = sanitizeHtml(email?.trim() || '', {
    allowedTags: [],
    allowedAttributes: {}
  });

  const sanitizedMessage = sanitizeHtml(message?.trim() || '', {
    allowedTags: [],
    allowedAttributes: {}
  });

  // Validate inputs
  if (!sanitizedName) {
    return res.status(400).json({
      success: false,
      error: 'Name is required'
    });
  }

  if (!validator.isEmail(sanitizedEmail)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid email format'
    });
  }

  if (!sanitizedMessage) {
    return res.status(400).json({
      success: false,
      error: 'Message is required'
    });
  }

  req.sanitizedContactForm = {
    name: sanitizedName,
    email: sanitizedEmail,
    message: sanitizedMessage
  };

  next();
};

// Contact form submission API
app.post('/api/contact', authenticationLimiter, validateContactForm, async (req, res) => {
  const { name, email, message } = req.sanitizedContactForm;
  const timestamp = new Date().toLocaleString();

  // HTML template for the email
  const htmlTemplate = `
    <h1>New Contact Form Submission</h1>
    <p>A new inquiry has been submitted through the BlueShieldSec contact form:</p>
    <p><strong>Name:</strong> ${name}</p>
    <p><strong>Email:</strong> ${email}</p>
    <p><strong>Date:</strong> ${timestamp}</p>
    <p><strong>Message:</strong></p>
    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin-top: 10px;">
      ${message.replace(/\n/g, '<br>')}
    </div>
  `;

  // Email configuration
  const mailOptions = {
    from: "exceeltrcode@gmail.com",
    to: "william@blueshieldsec.com",
    subject: "BlueShieldSec - New Contact Form Submission",
    html: htmlTemplate
  };

  try {
    // Send email notification to admin
    await transporter.sendMail(mailOptions);

    // Send confirmation email to the sender
    const senderMailOptions = {
      from: "exceeltrcode@gmail.com",
      to: email,
      subject: "Thank You for Contacting BlueShieldSec",
      html: `
        <h1>Thank You for Contacting BlueShieldSec</h1>
        <p>Dear ${name},</p>
        <p>We have received your inquiry and will get back to you as soon as possible.</p>
        <p>For your records, here is a copy of your message:</p>
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 10px 0;">
          ${message.replace(/\n/g, '<br>')}
        </div>
        <p>Best regards,<br>The BlueShieldSec Team</p>
      `
    };

    await transporter.sendMail(senderMailOptions);

    res.status(200).json({
      success: true,
      message: "Your message has been sent successfully"
    });

  } catch (error) {
    console.error("Error sending contact form email:", error);
    res.status(500).json({
      success: false,
      error: "Error sending message. Please try again later."
    });
  }
});



// Start the server
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Handle process termination and cleanup MongoDB connection
process.on('SIGINT', async () => {
  console.log('Closing MongoDB connection');
  await mongoClient.close();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});