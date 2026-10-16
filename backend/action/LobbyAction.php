<?php
    require_once("action/CommonAction.php");
    require_once("action/DAO/ChatDAO.php");

    class LobbyAction extends CommonAction {

        public function __construct() {
            parent::__construct(CommonAction::$VISIBILITY_MEMBER);
        }

        protected function executeAction() {
            $chats = "";
            
            if (!empty($_POST["message"])) {
                ChatDAO::addChat($_POST["message"]);
                header("location: lobby.php");
                exit;
            }


            $chats = ChatDAO::getChats();

            return compact("chats");
        }
    }