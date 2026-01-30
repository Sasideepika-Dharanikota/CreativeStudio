const { getDB } = require('../config/database');

class Subscriber {
    static async findAll() {
        const db = getDB();
        return await db.all('SELECT * FROM subscribers ORDER BY subscribedAt DESC');
    }

    static async findById(id) {
        const db = getDB();
        return await db.get('SELECT * FROM subscribers WHERE id = ?', id);
    }

    static async findOne(filter) {
        const db = getDB();
        const { email } = filter;
        return await db.get('SELECT * FROM subscribers WHERE email = ?', email);
    }

    static async create(data) {
        const db = getDB();
        const { email, verified = false, newsletters = true, updates = true } = data;
        
        // Check if email already exists
        const existing = await this.findOne({ email });
        if (existing) {
            throw new Error('Email already subscribed');
        }
        
        const result = await db.run(
            'INSERT INTO subscribers (email, verified, newsletters, updates) VALUES (?, ?, ?, ?)',
            [email, verified ? 1 : 0, newsletters ? 1 : 0, updates ? 1 : 0]
        );
        
        return { id: result.lastID, ...data };
    }

    static async findByIdAndUpdate(id, data) {
        const db = getDB();
        const { email, verified, newsletters, updates } = data;
        
        await db.run(
            'UPDATE subscribers SET email = ?, verified = ?, newsletters = ?, updates = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
            [email, verified ? 1 : 0, newsletters ? 1 : 0, updates ? 1 : 0, id]
        );
        
        return await this.findById(id);
    }

    static async findByIdAndDelete(id) {
        const db = getDB();
        const subscriber = await this.findById(id);
        if (subscriber) {
            await db.run('DELETE FROM subscribers WHERE id = ?', id);
        }
        return subscriber;
    }
}

module.exports = Subscriber;
