package com.vidhyardhi.backend.runner;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import java.util.List;
import java.util.Map;

@Component
public class DbMigrationRunner implements CommandLineRunner {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) throws Exception {
        System.out.println("Running temporary database migration to drop unique constraint on user_id in teacher table...");
        try {
            // 1. Check if unique index exists on user_id
            List<Map<String, Object>> indexes = jdbcTemplate.queryForList("SHOW INDEX FROM teacher");
            String uniqueIndexName = null;
            for (Map<String, Object> index : indexes) {
                String columnName = (String) index.get("Column_name");
                String keyName = (String) index.get("Key_name");
                Long nonUnique = null;
                Object nonUniqueObj = index.get("Non_unique");
                if (nonUniqueObj instanceof Number) {
                    nonUnique = ((Number) nonUniqueObj).longValue();
                }

                if ("user_id".equals(columnName) && nonUnique != null && nonUnique == 0 && !"PRIMARY".equals(keyName)) {
                    uniqueIndexName = keyName;
                    break;
                }
            }

            if (uniqueIndexName != null) {
                System.out.println("Found unique index on user_id: " + uniqueIndexName + ". Finding foreign key constraint...");
                
                // 2. Find foreign key constraint name
                List<Map<String, Object>> fkList = jdbcTemplate.queryForList(
                    "SELECT CONSTRAINT_NAME " +
                    "FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE " +
                    "WHERE TABLE_SCHEMA = DATABASE() " +
                    "  AND TABLE_NAME = 'teacher' " +
                    "  AND COLUMN_NAME = 'user_id' " +
                    "  AND REFERENCED_TABLE_NAME = 'users'"
                );

                String fkName = null;
                if (!fkList.isEmpty()) {
                    fkName = (String) fkList.get(0).get("CONSTRAINT_NAME");
                }

                if (fkName != null) {
                    System.out.println("Dropping foreign key constraint: " + fkName);
                    jdbcTemplate.execute("ALTER TABLE teacher DROP FOREIGN KEY " + fkName);
                }

                // 3. Drop unique index
                System.out.println("Dropping unique index: " + uniqueIndexName);
                jdbcTemplate.execute("ALTER TABLE teacher DROP INDEX " + uniqueIndexName);

                if (fkName != null) {
                    // 4. Recreate foreign key constraint
                    System.out.println("Recreating foreign key constraint: " + fkName);
                    jdbcTemplate.execute("ALTER TABLE teacher ADD CONSTRAINT " + fkName + " FOREIGN KEY (user_id) REFERENCES users(id)");
                }

                System.out.println("Successfully migrated unique index on user_id to non-unique!");
            } else {
                System.out.println("No unique index found on user_id in teacher table. Skipping migration.");
            }
        } catch (Exception e) {
            System.err.println("Migration failed: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
