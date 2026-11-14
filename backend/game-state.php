<?php
    require_once("action/Game-StateAction.php");

    $action = new GameStateAction();
    
    $data = $action->execute();

    echo json_encode($data["result"]);