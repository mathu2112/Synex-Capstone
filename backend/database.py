
import mysql.connector
from mysql.connector import Error


# Connect to the Synex MySQL database
def create_database_connection():

    try:
        connection = mysql.connector.connect(
            host="localhost",
            user="root",
            password="root",
            database="synex_db"
        )

        if connection.is_connected():
            print("Successfully connected to Synex database.")
            return connection

    except Error as error:
        print("Database connection failed:", error)

    return None
