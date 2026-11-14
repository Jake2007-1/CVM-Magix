<?php
    require_once("action/CommonAction.php");

    class GameActionAction extends CommonAction {

        public function __construct() {
            parent::__construct(CommonAction::$VISIBILITY_MEMBER);
        }

        protected function executeAction() {
            $data = [];
            $data["key"] = $_SESSION["key"]; 
            $data["type"] = $_POST["type"];
            if ($_POST["type"] === "PLAY"){
                $data["uid"] = $_POST["uid"];
            } 
            elseif($_POST["type"] === "ATTACK"){
                $data["uid"] = $_POST["uid"];
                $data["targetuid"] = $_POST["targetuid"];
            }

            
            $result = parent::callAPI("games/action", $data);

            return compact("result");
        }
    }
