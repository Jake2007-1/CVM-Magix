<?php
    require_once("action/CommonAction.php");

    class GameObserve extends CommonAction {

        public function __construct() {
            parent::__construct(CommonAction::$VISIBILITY_MEMBER);
        }

        protected function executeAction() {
            $data = [];
            $data["key"] = $_SESSION["key"];
            $data["username"] = $_POST["username"];
            session_write_close();
            $result = parent::callAPI("games/observe", $data);

            return compact("result");
        }
    }