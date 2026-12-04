#!/bin/sh
# 탐구실험실 시험 전체
set -e
node tests/inquiry-topics.mjs
node tests/inquiry-viz.mjs
node tests/inquiry-lab.mjs
node tests/inquiry-rooms.mjs
