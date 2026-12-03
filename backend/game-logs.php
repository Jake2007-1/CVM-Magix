<?php
    require_once("action/Game-LogsAction.php");

    $action = new GameLogsAction();
    $data = $action->execute();

    echo json_encode($data["result"]);
