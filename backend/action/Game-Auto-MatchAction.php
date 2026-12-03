<?php
    require_once("action/CommonAction.php");

    class GameAutoMatchAction extends CommonAction {

        public function __construct() {
            parent::__construct(CommonAction::$VISIBILITY_MEMBER);
        }

        protected function executeAction() {
            $data = [];
            $data["key"] = $_SESSION["key"]; 
            $data["type"] = $_POST["type"];
            
            $result = parent::callAPI("games/auto-match", $data);

            if (in_array($result, ["JOINED_PVP", "CREATED_PVP", "JOINED_TRAINING"], true)) {
                unset($_SESSION["current_opponent"]);
            }

            return compact("result");
        }
    }
