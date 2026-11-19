<?php
    require_once("action/CommonAction.php");

    class GameStateAction extends CommonAction {

        public function __construct() {
            parent::__construct(CommonAction::$VISIBILITY_MEMBER);
        }

        protected function executeAction() {
            $data = [];
            $data["key"] = $_SESSION["key"];
            session_write_close();
            $result = parent::callAPI("games/state", $data);

            return compact("result");
        }
    }