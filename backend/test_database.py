
from database import create_database_connection


# Test the MySQL connection
connection = create_database_connection()

if connection:
    print("Synex database connection test successful!")

    connection.close()
    print("Database connection closed.")

else:
    print("Could not connect to Synex database.")
