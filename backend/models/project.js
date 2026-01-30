const { getDB } = require('../config/database');

class Project {
    static async findAll() {
        const db = getDB();
        return await db.all('SELECT * FROM projects ORDER BY createdAt DESC');
    }

    static async findById(id) {
        const db = getDB();
        return await db.get('SELECT * FROM projects WHERE id = ?', id);
    }

    static async create(data) {
        const db = getDB();
        const { name, description, imageUrl, category = 'web', tags = [] } = data;
        const tagsJson = JSON.stringify(tags);
        
        const result = await db.run(
            'INSERT INTO projects (name, description, imageUrl, category, tags) VALUES (?, ?, ?, ?, ?)',
            [name, description, imageUrl, category, tagsJson]
        );
        
        return { id: result.lastID, ...data };
    }

    static async findByIdAndUpdate(id, data) {
        const db = getDB();
        const { name, description, imageUrl, category, tags } = data;
        const tagsJson = tags ? JSON.stringify(tags) : undefined;
        
        await db.run(
            'UPDATE projects SET name = ?, description = ?, imageUrl = ?, category = ?, tags = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
            [name, description, imageUrl, category, tagsJson, id]
        );
        
        return await this.findById(id);
    }

    static async findByIdAndDelete(id) {
        const db = getDB();
        const project = await this.findById(id);
        if (project) {
            await db.run('DELETE FROM projects WHERE id = ?', id);
        }
        return project;
    }
}

module.exports = Project;
