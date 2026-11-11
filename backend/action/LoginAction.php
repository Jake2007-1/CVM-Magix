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
            
            $resultAPI = parent::callAPI("signin", $data);

            if ($resultAPI == "INVALID_USERNAME_PASSWORD" ) {
	            $result = "INVALID_USERNAME_PASSWORD";
            }
            else {
	            $key = $resultAPI->key;
                $_SESSION["key"] = $key;
                $_SESSION["visibility"] = CommonAction::$VISIBILITY_MEMBER;
            }

            return compact("result");
        }
    }