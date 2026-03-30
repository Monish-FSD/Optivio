import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

public class DbFixId {
    public static void main(String[] args) {
        try {
            Connection conn = DriverManager.getConnection("jdbc:mysql://localhost:3306/optiviodb?serverTimezone=UTC", "root", "root");
            Statement stmt = conn.createStatement();
            
            // Delete all records to perfectly reset ID to 1.
            stmt.executeUpdate("TRUNCATE TABLE users");
            
            System.out.println("SUCCESS: Truncated users table. IDs will restart from 1.");
            
            conn.close();
        } catch (Exception e) {
            System.err.println("ERROR: Could not reset ALter table. " + e.getMessage());
            e.printStackTrace();
        }
    }
}
