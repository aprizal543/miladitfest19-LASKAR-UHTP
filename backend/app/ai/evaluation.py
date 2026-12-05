"""Exact fixture comparison; ground truth must be fixed before inference."""

from collections.abc import Hashable
from dataclasses import dataclass


@dataclass(frozen=True)
class ExactScore:
    true_positives: int
    false_positives: int
    false_negatives: int
    precision: float
    recall: float
    f1: float


def evaluate_exact(predicted: set[Hashable], expected: set[Hashable]) -> ExactScore:
    tp = len(predicted & expected)
    fp = len(predicted - expected)
    fn = len(expected - predicted)
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return ExactScore(tp, fp, fn, precision, recall, f1)
