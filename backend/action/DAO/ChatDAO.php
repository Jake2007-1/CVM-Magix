<?php
    require_once("action/DAO/Connection.php");
    class AnswerDAO {
        public static function getChats() {
            $result = null;

            $connection = Connection::getConnection();
            
            $statement = $connection->prepare("SELECT author, text FROM chat_logs");
            $statement->execute();

            $result = $statement->fetchAll();

            return $result;
        }

        public static function addChat($author, $text) {
            $connection = Connection::getConnection();
            $statement = $connection->prepare("INSERT INTO chat_logs (author, text) VALUES (?,?)");
            $statement->execute([$author, $text]); 
        }

    }