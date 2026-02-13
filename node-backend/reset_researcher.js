const { initSqlite, getDb } = require('./db/sqlite');
const { initAuthTables } = require('./db/auth');
const bcrypt = require('bcrypt');

async function reset() {
    await initSqlite();
    await initAuthTables();
    const db = getDb();
    const passwordHash = await bcrypt.hash('research123', 10);

    db.run('DELETE FROM researchers WHERE email = ?', ['researcher@test.com'], (err) => {
        db.run(
            `INSERT INTO researchers (name, email, password_hash, institution, designation, research_area)
       VALUES (?, ?, ?, ?, ?, ?)`,
            ['Test Researcher', 'researcher@test.com', passwordHash, 'Test University', 'Scientist', 'Agriculture'],
            (err) => {
                if (err) console.error(err);
                else console.log('Researcher account reset successfully');
                process.exit(0);
            }
        );
    });
}

reset();
