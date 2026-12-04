
var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function (req, res, next) {
  try {
    req.db.query('SELECT * FROM todos;', (err, results) => {
      if (err) {
        console.error('Error fetching todos:', err);
        return res.status(500).send('Error fetching todos');
      }

      res.render('index', {
        title: 'Downtown Donuts',
        todos: results
      });
    });
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).send('Error fetching items');
  }
});

/* GET Our Story page. */
router.get('/aboutUs', function (req, res) {
  res.render('aboutUs', { title: 'Our Story' });
});

/* GET Menu page. */
router.get('/menu', function (req, res) {
  res.render('menu', { title: 'Menu' });
});



/* GET Feedback page with pagination. */
router.get('/feedback', function(req, res) {
    let currentPage = parseInt(req.query.page) || 1;

    if (currentPage < 1) {
        currentPage = 1;
    }

    const commentsPerPage = 5;

    // Count all comments in the database.
    req.db.query(
        'SELECT COUNT(*) AS total FROM feedback',
        (err, countResults) => {
            if (err) {
                console.error('Error counting feedback:', err);
                return res.status(500).send('Error loading feedback');
            }

            const totalComments = countResults[0].total;
            const totalPages = Math.max(
                1,
                Math.ceil(totalComments / commentsPerPage)
            );

            currentPage = Math.min(currentPage, totalPages);

            const offset = (currentPage - 1) * commentsPerPage;

            // Retrieve five comments for the current page.
            req.db.query(
                'SELECT * FROM feedback ORDER BY created_at DESC LIMIT ? OFFSET ?',
                [commentsPerPage, offset],
                (err, results) => {
                    if (err) {
                        console.error('Error fetching feedback:', err);
                        return res.status(500).send('Error loading feedback');
                    }

                    res.render('feedback', {
                        title: 'Comments',
                        comments: results,
                        currentPage: currentPage,
                        totalPages: totalPages,
                        nameError: req.query.error === 'name'
                    });
                }
            );
        }
    );
});

/* POST Feedback page. */
router.post('/feedback', function(req, res) {
    const commenter = req.body.commenter
        ? req.body.commenter.trim()
        : '';

    const comment = req.body.comment
        ? req.body.comment.trim()
        : '';

    // Check that the name was entered.
    if (commenter === '') {
        return res.redirect('/feedback?error=name');
    }

    // Check that the comment was entered.
    if (comment === '') {
        return res.redirect('/feedback');
    }

    // Save the feedback to the database.
    req.db.query(
        'INSERT INTO feedback (commenter, comment) VALUES (?, ?)',
        [commenter, comment],
        (err, results) => {
            if (err) {
                console.error('Error saving feedback:', err);
                return res.status(500).send('Error submitting feedback');
            }

            console.log('Feedback successfully saved:', results);

            res.redirect('/feedback');
        }
    );
});



/* CREATE feedback comment. */
router.post('/feedback', function (req, res, next) {
  const { commenter, comment } = req.body;

  // Check that the name and comment aren't empty.
  if (!commenter || commenter.trim() === '') {
    return res.redirect('/feedback?error=name');
  }

  if (!comment || comment.trim() === '') {
    return res.redirect('/feedback');
  }

  try {
    req.db.query(
      'INSERT INTO feedback (commenter, comment) VALUES (?, ?);',
      [commenter.trim(), comment.trim()],
      (err, results) => {
        if (err) {
          console.error('Error adding feedback:', err);
          return res.status(500).send('Error adding feedback');
        }

        console.log('Feedback added successfully:', results);
        res.redirect('/feedback');
      }
    );
  } catch (error) {
    console.error('Error adding feedback:', error);
    res.status(500).send('Error adding feedback');
  }
});

module.exports = router;
