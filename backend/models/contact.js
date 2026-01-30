const { getDB } = require('../config/database');

class Contact {
    static async findAll() {
        const db = getDB();
        return await db.all('SELECT * FROM contacts ORDER BY submittedAt DESC');
    }

    static async findById(id) {
        const db = getDB();
        return await db.get('SELECT * FROM contacts WHERE id = ?', id);
    }

    static async create(data) {
        const db = getDB();
        const { fullName, email, mobile, city, message } = data;
        
        const result = await db.run(
            'INSERT INTO contacts (fullName, email, mobile, city, message) VALUES (?, ?, ?, ?, ?)',
            [fullName, email, mobile, city, message]
        );
        
        return { id: result.lastID, ...data };
    }

    static async findByIdAndUpdate(id, data) {
        const db = getDB();
        const { fullName, email, mobile, city, message, read } = data;
        
        await db.run(
            'UPDATE contacts SET fullName = ?, email = ?, mobile = ?, city = ?, message = ?, read = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
            [fullName, email, mobile, city, message, read ? 1 : 0, id]
        );
        
        return await this.findById(id);
    }

    static async findByIdAndDelete(id) {
        const db = getDB();
        const contact = await this.findById(id);
        if (contact) {
            await db.run('DELETE FROM contacts WHERE id = ?', id);
        }
        return contact;
    }
}

module.exports = Contact;
