const { getDB } = require('../config/database');

class Client {
    static findAll(callback) {
        const db = getDB();
        db.all('SELECT * FROM clients ORDER BY createdAt DESC', (err, rows) => {
            if (err) {
                callback(err, null);
            } else {
                callback(null, rows);
            }
        });
    }

    static findById(id, callback) {
        const db = getDB();
        db.get('SELECT * FROM clients WHERE id = ?', [id], (err, row) => {
            if (err) {
                callback(err, null);
            } else {
                callback(null, row);
            }
        });
    }

    static create(data, callback) {
        const db = getDB();
        const { name, designation, company, description, imageUrl, rating = 5 } = data;

        db.run(
            'INSERT INTO clients (name, designation, company, description, imageUrl, rating) VALUES (?, ?, ?, ?, ?, ?)',
            [name, designation, company, description, imageUrl, rating],
            function(err) {
                if (err) {
                    callback(err, null);
                } else {
                    callback(null, { id: this.lastID, ...data });
                }
            }
        );
    }

    static findByIdAndUpdate(id, data, callback) {
        const db = getDB();
        const { name, designation, company, description, imageUrl, rating } = data;

        db.run(
            'UPDATE clients SET name = ?, designation = ?, company = ?, description = ?, imageUrl = ?, rating = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
            [name, designation, company, description, imageUrl, rating, id],
            (err) => {
                if (err) {
                    callback(err, null);
                } else {
                    this.findById(id, callback);
                }
            }
        );
    }

    static findByIdAndDelete(id, callback) {
        const db = getDB();
        this.findById(id, (err, client) => {
            if (err) {
                callback(err, null);
            } else if (client) {
                db.run('DELETE FROM clients WHERE id = ?', [id], (err) => {
                    if (err) {
                        callback(err, null);
                    } else {
                        callback(null, client);
                    }
                });
            } else {
                callback(null, null);
            }
        });
    }
}

module.exports = Client;
