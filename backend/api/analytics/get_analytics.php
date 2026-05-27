<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

$user = authenticate();
$user_id = $user['user_id'];

try {
    // 1. Total Income & Total Expenses (All Time)
    $stmt = $db->prepare("SELECT SUM(amount) as total FROM income WHERE user_id = :user_id");
    $stmt->execute([':user_id' => $user_id]);
    $total_income = floatval($stmt->fetch()['total']);
    
    $stmt = $db->prepare("SELECT SUM(amount) as total FROM expenses WHERE user_id = :user_id");
    $stmt->execute([':user_id' => $user_id]);
    $total_expenses = floatval($stmt->fetch()['total']);
    
    $balance = $total_income - $total_expenses;
    
    // 2. Current Month Stats
    $current_month = intval(date('m'));
    $current_year = intval(date('Y'));
    
    $stmt = $db->prepare("SELECT SUM(amount) as total FROM income WHERE user_id = :user_id AND MONTH(income_date) = :m AND YEAR(income_date) = :y");
    $stmt->execute([':user_id' => $user_id, ':m' => $current_month, ':y' => $current_year]);
    $monthly_income = floatval($stmt->fetch()['total']);
    
    $stmt = $db->prepare("SELECT SUM(amount) as total FROM expenses WHERE user_id = :user_id AND MONTH(expense_date) = :m AND YEAR(expense_date) = :y");
    $stmt->execute([':user_id' => $user_id, ':m' => $current_month, ':y' => $current_year]);
    $monthly_expenses = floatval($stmt->fetch()['total']);
    
    $monthly_savings = $monthly_income - $monthly_expenses;
    
    // 3. Category distribution (Expenses)
    $stmt = $db->prepare("
        SELECT c.name, c.color, c.icon, SUM(e.amount) as value 
        FROM expenses e
        JOIN categories c ON e.category_id = c.id
        WHERE e.user_id = :user_id
        GROUP BY e.category_id
        ORDER BY value DESC
    ");
    $stmt->execute([':user_id' => $user_id]);
    $category_expenses = $stmt->fetchAll();
    
    // 4. Category distribution (Income)
    $stmt = $db->prepare("
        SELECT c.name, c.color, c.icon, SUM(i.amount) as value 
        FROM income i
        JOIN categories c ON i.category_id = c.id
        WHERE i.user_id = :user_id
        GROUP BY i.category_id
        ORDER BY value DESC
    ");
    $stmt->execute([':user_id' => $user_id]);
    $category_income = $stmt->fetchAll();
    
    // 5. Last 6 Months Trend (Income vs Expense)
    $months_trend = [];
    for ($i = 5; $i >= 0; $i--) {
        $m = date('m', strtotime("-$i months"));
        $y = date('Y', strtotime("-$i months"));
        $month_name = date('M', strtotime("-$i months"));
        
        $stmt = $db->prepare("SELECT SUM(amount) as total FROM income WHERE user_id = :user_id AND MONTH(income_date) = :m AND YEAR(income_date) = :y");
        $stmt->execute([':user_id' => $user_id, ':m' => intval($m), ':y' => intval($y)]);
        $inc = floatval($stmt->fetch()['total']);
        
        $stmt = $db->prepare("SELECT SUM(amount) as total FROM expenses WHERE user_id = :user_id AND MONTH(expense_date) = :m AND YEAR(expense_date) = :y");
        $stmt->execute([':user_id' => $user_id, ':m' => intval($m), ':y' => intval($y)]);
        $exp = floatval($stmt->fetch()['total']);
        
        $months_trend[] = [
            'month' => $month_name,
            'income' => $inc,
            'expense' => $exp,
            'savings' => $inc - $exp
        ];
    }
    
    // 6. Recent Unified Transactions (Unified Union)
    $stmt = $db->prepare("
        (SELECT 'income' as transaction_type, id, income_date as transaction_date, party_name, payment_mode, payment_reason, amount, category_id, remarks 
         FROM income WHERE user_id = :inc_user_id)
        UNION ALL
        (SELECT 'expense' as transaction_type, id, expense_date as transaction_date, party_name, payment_mode, payment_reason, amount, category_id, remarks 
         FROM expenses WHERE user_id = :exp_user_id)
        ORDER BY transaction_date DESC, id DESC
        LIMIT 10
    ");
    $stmt->execute([
        ':inc_user_id' => $user_id,
        ':exp_user_id' => $user_id
    ]);
    $recent_raw = $stmt->fetchAll();
    
    $recent_transactions = [];
    foreach ($recent_raw as $t) {
        $cat_stmt = $db->prepare("SELECT name, color, icon FROM categories WHERE id = :id LIMIT 1");
        $cat_stmt->execute([':id' => $t['category_id']]);
        $cat = $cat_stmt->fetch();
        
        $recent_transactions[] = array_merge($t, [
            'category_name' => $cat ? $cat['name'] : 'Others',
            'category_color' => $cat ? $cat['color'] : '#64748b',
            'category_icon' => $cat ? $cat['icon'] : 'Tag'
        ]);
    }
    
    // 7. Dynamic Smart Insights
    $insights = [];
    if ($monthly_expenses > 0 && $monthly_income > 0) {
        $rate = ($monthly_expenses / $monthly_income) * 100;
        if ($rate > 80) {
            $insights[] = [
                'type' => 'warning',
                'message' => "High spending rate alert! You have spent " . number_format($rate, 1) . "% of your monthly income so far."
            ];
        } else if ($rate < 40) {
            $insights[] = [
                'type' => 'success',
                'message' => "Excellent budgeting! You have saved " . number_format(100 - $rate, 1) . "% of your income this month."
            ];
        }
    }
    
    if (count($category_expenses) > 0) {
        $top_cat = $category_expenses[0];
        $insights[] = [
            'type' => 'info',
            'message' => "Your largest spending category is '" . htmlspecialchars($top_cat['name']) . "' at $" . number_format($top_cat['value'], 2) . "."
        ];
    }
    
    if (empty($insights)) {
        $insights[] = [
            'type' => 'info',
            'message' => "Start recording more transactions to unlock customized financial insights."
        ];
    }

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => [
            "summary" => [
                "total_income" => $total_income,
                "total_expenses" => $total_expenses,
                "balance" => $balance,
                "monthly_income" => $monthly_income,
                "monthly_expenses" => $monthly_expenses,
                "monthly_savings" => $monthly_savings
            ],
            "category_expenses" => $category_expenses,
            "category_income" => $category_income,
            "months_trend" => $months_trend,
            "recent_transactions" => $recent_transactions,
            "insights" => $insights
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Analytics calculation failure: " . $e->getMessage()
    ]);
}
?>
