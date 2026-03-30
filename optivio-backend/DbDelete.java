import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

public class DbDelete {
    public static void main(String[] args) {
        try {
            Connection conn = DriverManager.getConnection("jdbc:mysql://localhost:3306/optiviodb?serverTimezone=UTC", "root", "root");
            Statement stmt = conn.createStatement();
            
            // Delete all records from users table
            int rowsAffected = stmt.executeUpdate("DELETE FROM users");
            
            System.out.println("SUCCESS: " + rowsAffected + " old users have been deleted from the database.");
            
            conn.close();
        } catch (Exception e) {
            System.err.println("ERROR: Could not delete users. " + e.getMessage());
            e.printStackTrace();
        }
    }
}
