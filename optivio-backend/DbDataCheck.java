import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

public class DbDataCheck {
    public static void main(String[] args) {
        try {
            Connection conn = DriverManager.getConnection("jdbc:mysql://localhost:3306/optiviodb?serverTimezone=UTC", "root", "root");
            Statement stmt = conn.createStatement();
            ResultSet rs = stmt.executeQuery("SELECT id, name, phone, company FROM users");
            System.out.println("USER DATA IN DATABASE:");
            System.out.println("-------------------------------------------------");
            System.out.printf("%-5s | %-15s | %-15s | %-15s%n", "ID", "NAME", "PHONE", "COMPANY");
            System.out.println("-------------------------------------------------");
            while (rs.next()) {
                System.out.printf("%-5d | %-15s | %-15s | %-15s%n", 
                    rs.getInt("id"), 
                    rs.getString("name"), 
                    rs.getString("phone"), 
                    rs.getString("company"));
            }
            conn.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
