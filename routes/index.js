
var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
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
router.get('/aboutUs', function(req, res) {
    res.render('aboutUs', { title: 'Our Story' });
});

/* GET Menu page. */
router.get('/menu', function(req, res) {
    res.render('menu', { title: 'Menu' });
});

/* GET Feedback page. */
router.get('/feedback', function(req, res) {
    res.render('feedback', { title: 'Comments' });
});

/* CREATE todo. */
router.post('/create', function(req, res, next) {
    const { task } = req.body;

    try {
        req.db.query('INSERT INTO todos (task) VALUES (?);', [task], (err, results) => {
            if (err) {
                console.error('Error adding todo:', err);
                return res.status(500).send('Error adding todo');
            }

            console.log('Todo added successfully:', results);
            res.redirect('/');
        });
    } catch (error) {
        console.error('Error adding todo:', error);
        res.status(500).send('Error adding todo');
    }
});

/* DELETE todo. */
router.post('/delete', function(req, res, next) {
    const { id } = req.body;

    try {
        req.db.query('DELETE FROM todos WHERE id = ?;', [id], (err, results) => {
            if (err) {
                console.error('Error deleting todo:', err);
                return res.status(500).send('Error deleting todo');
            }

            console.log('Todo deleted successfully:', results);
            res.redirect('/');
        });
    } catch (error) {
        console.error('Error deleting todo:', error);
        res.status(500).send('Error deleting todo');
    }
});

module.exports = router;
