<?php
    require_once("action/CommonAction.php");

    class LoginAction extends CommonAction {

        public function __construct() {
            parent::__construct(CommonAction::$VISIBILITY_PUBLIC);
        }

        protected function executeAction() {
            $result = "Ok";
            
            $data["username"] = $_POST["username"];
            $data["password"] = $_POST["password"];
            
            $result = parent::callAPI("signin", $data);
            return compact("result");
        }
    }