from app.ai.evaluation import evaluate_exact


def test_exact_evaluation_uses_fixed_ground_truth():
    expected = {("skill", "Python"), ("skill", "SQL"), ("education", "S1")}
    predicted = {("skill", "Python"), ("skill", "SQL"), ("skill", "R")}
    score = evaluate_exact(predicted, expected)
    assert (score.true_positives, score.false_positives, score.false_negatives) == (2, 1, 1)
    assert round(score.precision, 4) == 0.6667
    assert round(score.recall, 4) == 0.6667
    assert round(score.f1, 4) == 0.6667


def test_empty_predictions_do_not_claim_perfect_quality():
    score = evaluate_exact(set(), set())
    assert score.f1 == 0.0
