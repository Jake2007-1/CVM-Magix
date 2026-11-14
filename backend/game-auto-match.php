<?php
    require_once("action/Game-Auto-MatchAction.php");

    $action = new GameAutoMatchAction();
    
    $data = $action->execute();

    echo json_encode($data["result"]);
