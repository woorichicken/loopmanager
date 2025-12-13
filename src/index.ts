import { LinearService } from './linear-service';
import { Issue } from '@linear/sdk';
import * as dotenv from 'dotenv';
import * as readline from 'readline';

dotenv.config();

const apiKey = process.env.LINEAR_API_KEY;
if (!apiKey) {
  console.error('LINEAR_API_KEY not found');
  process.exit(1);
}

const linear = new LinearService(apiKey);

// readline 인터페이스 생성
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// 프롬프트를 Promise로 감싸서 async/await 사용 가능하게
function prompt(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

// 이슈 목록 출력
function displayIssues(issues: Issue[]) {
  console.log('\n========== 할당된 이슈 목록 ==========\n');

  if (issues.length === 0) {
    console.log('  (할당된 이슈가 없습니다)');
    return;
  }

  issues.forEach((issue, index) => {
    // 상태 정보는 비동기라서 일단 기본 정보만 출력
    console.log(`  [${index + 1}] ${issue.identifier} - ${issue.title}`);
  });

  console.log('\n======================================\n');
}

// 선택한 이슈 처리
async function processTask(issue: Issue) {
  console.log(`\n[처리 시작] ${issue.identifier}: ${issue.title}`);

  try {
    // 1. 상태를 In Progress로 변경
    await linear.updateIssueStatus(issue.id, 'In Progress');
    console.log(`  -> 상태를 'In Progress'로 변경했습니다.`);

    // 2. 작업 수행 (여기에 실제 로직 추가)
    console.log(`  -> 작업 처리 중...`);
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 3. 결과 코멘트 추가
    const result = `이 이슈가 CLI 에이전트에 의해 처리되었습니다.`;
    await linear.addComment(issue.id, result);
    console.log(`  -> 코멘트를 추가했습니다.`);

    console.log(`[처리 완료] ${issue.identifier}\n`);

  } catch (error) {
    console.error(`[오류] 이슈 처리 중 문제 발생:`, error);
  }
}

// 메인 메뉴 루프
async function mainMenu() {
  while (true) {
    try {
      // 모든 할당된 이슈 조회 (상태 필터 없음)
      const issues = await linear.getAssignedIssues();
      displayIssues(issues);

      if (issues.length === 0) {
        const retry = await prompt('다시 조회하려면 Enter, 종료하려면 q 입력: ');
        if (retry.toLowerCase() === 'q') break;
        continue;
      }

      console.log('명령어: [번호] 이슈 처리 | [r] 새로고침 | [q] 종료');
      const input = await prompt('선택: ');

      if (input.toLowerCase() === 'q') {
        console.log('프로그램을 종료합니다.');
        break;
      }

      if (input.toLowerCase() === 'r') {
        continue;
      }

      const selectedIndex = parseInt(input, 10) - 1;

      if (isNaN(selectedIndex) || selectedIndex < 0 || selectedIndex >= issues.length) {
        console.log('잘못된 입력입니다. 다시 선택해주세요.');
        continue;
      }

      const selectedIssue = issues[selectedIndex];
      await processTask(selectedIssue);

    } catch (error) {
      console.error('오류 발생:', error);
    }
  }

  rl.close();
}

async function main() {
  console.log('=================================');
  console.log('   LoopManager CLI Agent v1.0');
  console.log('=================================\n');

  const me = await linear.getCurrentUser();
  console.log(`로그인: ${me.name}`);

  await mainMenu();
}

main().catch(console.error);
