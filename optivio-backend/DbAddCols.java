import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

public class DbAddCols {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/optiviodb";
        String user = "root";
        String password = "";

        try (Connection conn = DriverManager.getConnection(url, user, password);
             Statement stmt = conn.createStatement()) {

            try {
                stmt.execute("ALTER TABLE users ADD COLUMN phone VARCHAR(255)");
                System.out.println("Phone column added/updated successfully.");
            } catch (Exception e) {
                System.out.println("Phone already exists or error: " + e.getMessage());
            }

            try {
                stmt.execute("ALTER TABLE users ADD COLUMN company VARCHAR(255)");
                System.out.println("Company column added/updated successfully.");
            } catch (Exception e) {
                System.out.println("Company already exists or error: " + e.getMessage());
            }

            try {
                stmt.execute("ALTER TABLE users ADD COLUMN password VARCHAR(255)");
                System.out.println("Password column added/updated successfully.");
            } catch (Exception e) {
                System.out.println("Password already exists or error: " + e.getMessage());
            }

            try {
                stmt.execute("ALTER TABLE users ADD COLUMN profile_picture LONGTEXT");
                System.out.println("profile_picture column added/updated successfully.");
            } catch (Exception e) {
                System.out.println("profile_picture already exists or error: " + e.getMessage());
            }

            try {
                stmt.execute("ALTER TABLE users ADD COLUMN is_email_verified BOOLEAN DEFAULT FALSE");
                System.out.println("is_email_verified column added/updated successfully.");
            } catch (Exception e) {
                System.out.println("is_email_verified already exists or error: " + e.getMessage());
            }

            try {
                stmt.execute("ALTER TABLE users ADD COLUMN verification_code VARCHAR(255)");
                System.out.println("verification_code column added/updated successfully.");
            } catch (Exception e) {
                System.out.println("verification_code already exists or error: " + e.getMessage());
            }

            try {
                stmt.execute("ALTER TABLE users ADD COLUMN two_factor_enabled BOOLEAN DEFAULT FALSE");
                System.out.println("two_factor_enabled column added/updated successfully.");
            } catch (Exception e) {
                System.out.println("two_factor_enabled already exists or error: " + e.getMessage());
            }

            try {
                stmt.execute("ALTER TABLE users ADD COLUMN two_factor_code VARCHAR(255)");
                System.out.println("two_factor_code column added/updated successfully.");
            } catch (Exception e) {
                System.out.println("two_factor_code already exists or error: " + e.getMessage());
            }

            System.out.println("Database patching completed!");

        } catch (Exception e) {
            System.err.println("Failed to connect to MySQL: " + e.getMessage());
        }
    }
}
