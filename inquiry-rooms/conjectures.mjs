// 난제실험실 시작 파일: 주제 목록 + 공통 실험 화면.
import {topics, groups} from './conjecture-topics.mjs';
import {setup} from './common.mjs';
import {mountLab} from './lab.mjs';
setup(topics, groups, Object.fromEntries(topics.filter(t => t.params).map(t => [t.id, mountLab])));
