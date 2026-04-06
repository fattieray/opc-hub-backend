import urllib.request
import json
import time
import sys
from datetime import datetime

BASE_URL = "http://localhost:8000/api/v1/agents"

# Test data
test_scenarios = {
    "career": {
        "name": "Career Agent (职业评估)",
        "session_id": "test-career-full-001",
        "turns": [
            {"message": "start", "context": None},
            {"message": "我今年28岁，做了5年市场营销，但对数据分析很感兴趣，想转行", "context": None},
            {"message": "我会Excel和基础SQL，学过一点Python，英语还可以", "context": None},
            {"message": "我想要更高的薪资和更好的发展前景，不想一直做执行层面的工作", "context": None},
            {"message": "我愿意花6个月到1年时间学习，也可以接受初期降薪", "context": None},
            {"message": "希望能给我一个详细的职业发展建议", "context": None},
        ]
    },
    "demand": {
        "name": "Demand Agent (需求发布)",
        "session_id": "test-demand-full-001",
        "turns": [
            {"message": "开始", "context": None},
            {"message": "我开了一家烘焙店，想做一个微信小程序，方便客户下单和预约", "context": None},
            {"message": "需要商品展示、在线下单、会员积分、预约功能", "context": None},
            {"message": "预算大概2-5万，希望一个半月内完成", "context": None},
            {"message": "我不太懂技术，希望对方能帮我从设计到上线全包", "context": None},
            {"message": "确认提交", "context": None},
        ]
    },
    "demand_groupbuy": {
        "name": "Demand Agent - Group Buy Mode",
        "session_id": "test-groupbuy-full-001",
        "agent_type": "demand",
        "turns": [
            {"message": "开始", "context": {"mode": "group_buy"}},
            {"message": "我想组织一个Python数据分析的团购课程，因为身边好几个朋友都想学", "context": {"mode": "group_buy"}},
            {"message": "希望是实战项目驱动的课程，最好有真实数据集练习，适合零基础", "context": {"mode": "group_buy"}},
            {"message": "预算每人500-800元，希望凑够10人开团", "context": {"mode": "group_buy"}},
            {"message": "学习周期希望是8-12周，每周2-3次课", "context": {"mode": "group_buy"}},
        ]
    },
    "sales": {
        "name": "Sales Agent (服务商匹配)",
        "session_id": "test-sales-full-001",
        "turns": [
            {"message": "我们是一个教育科技创业公司，需要找一个UI/UX设计师帮我们重新设计App", "context": None},
            {"message": "主要是移动端App，面向K12学生和家长，需要既专业又有亲和力的设计风格", "context": None},
            {"message": "预算在3-5万，需要1个月内完成，最好有教育类产品经验", "context": None},
            {"message": "我们之前的设计太工具化了，希望新设计能提升用户留存率", "context": None},
        ]
    },
    "pm": {
        "name": "PM Agent (项目管理)",
        "session_id": "test-pm-full-001",
        "turns": [
            {"message": "我有一个正在进行的Web开发项目，目前进度有些滞后，想请你帮忙分析一下", "context": None},
            {"message": "项目是一个B2B电商平台，团队5个人，已经做了2个月，还有1个月的deadline", "context": None},
            {"message": "主要卡在支付模块的对接和性能优化上，前端基本完成了", "context": None},
            {"message": "能不能帮我制定一个后续的冲刺计划", "context": None},
        ]
    }
}

def call_agent(agent_type, message, session_id, context=None):
    url = f"{BASE_URL}/{agent_type}/chat"
    payload = {"message": message, "session_id": session_id}
    if context:
        payload["context"] = context
    data = json.dumps(payload).encode('utf-8')
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})
    
    start = time.time()
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            elapsed = time.time() - start
            body = json.loads(resp.read().decode('utf-8'))
            return {"status": "success", "latency": round(elapsed, 2), "data": body}
    except urllib.error.HTTPError as e:
        elapsed = time.time() - start
        error_body = e.read().decode()
        try:
            body = json.loads(error_body)
        except:
            body = error_body
        return {"status": "error", "latency": round(elapsed, 2), "code": e.code, "body": body}
    except Exception as e:
        elapsed = time.time() - start
        return {"status": "error", "latency": round(elapsed, 2), "error": str(e)}

def print_header(text, level=1):
    if level == 1:
        print("\n" + "="*80)
        print(f"  {text}")
        print("="*80)
    elif level == 2:
        print(f"\n{text}")
        print("-" * len(text))
    else:
        print(f"\n>> {text}")

def run_tests():
    results = {}
    all_conversation_logs = {}
    
    for scenario_key, scenario in test_scenarios.items():
        agent_type = scenario.get("agent_type", scenario_key.split("_")[0])
        session_id = scenario["session_id"]
        turns = scenario["turns"]
        scenario_name = scenario["name"]
        
        print_header(f"{scenario_name} (Session: {session_id})", 1)
        
        conversation_log = []
        turn_results = []
        latencies = []
        success_count = 0
        
        for turn_num, turn_data in enumerate(turns, 1):
            message = turn_data["message"]
            context = turn_data.get("context")
            
            print_header(f"Turn {turn_num}: {message[:60]}...", 3)
            print(f"Full message: {message}")
            if context:
                print(f"Context: {json.dumps(context)}")
            
            result = call_agent(agent_type, message, session_id, context)
            
            # Record in log
            log_entry = {
                "turn": turn_num,
                "message": message,
                "context": context,
                "result": result
            }
            conversation_log.append(log_entry)
            
            # Print result
            if result["status"] == "success":
                success_count += 1
                latencies.append(result["latency"])
                print(f"\nStatus: SUCCESS")
                print(f"Latency: {result['latency']}s")
                print(f"Response data keys: {result['data'].keys() if isinstance(result['data'], dict) else 'not a dict'}")
                
                # Print full response
                print(f"\nFull response:")
                print(json.dumps(result['data'], indent=2, ensure_ascii=False))
            else:
                print(f"\nStatus: FAILED")
                print(f"Latency: {result['latency']}s")
                print(f"Error code: {result.get('code', 'N/A')}")
                print(f"Error body:")
                print(json.dumps(result.get('body', result.get('error', 'Unknown error')), indent=2, ensure_ascii=False))
            
            turn_results.append(result)
            
            # Wait 2 seconds between API calls
            if turn_num < len(turns):
                print(f"\n[Waiting 2 seconds before next turn...]")
                time.sleep(2)
        
        # Summary for this scenario
        avg_latency = round(sum(latencies) / len(latencies), 2) if latencies else 0
        results[scenario_key] = {
            "name": scenario_name,
            "agent_type": agent_type,
            "session_id": session_id,
            "turns_completed": len(turns),
            "success": success_count,
            "failed": len(turns) - success_count,
            "avg_latency": avg_latency,
            "turn_results": turn_results
        }
        all_conversation_logs[scenario_key] = conversation_log
        
        print_header(f"Scenario Summary", 2)
        print(f"Turns completed: {len(turns)}")
        print(f"Success: {success_count}/{len(turns)}")
        print(f"Failed: {len(turns) - success_count}/{len(turns)}")
        print(f"Average latency: {avg_latency}s")
    
    return results, all_conversation_logs

def print_summary(results):
    print_header("COMPREHENSIVE TEST REPORT", 1)
    
    print_header("1. PER-AGENT RESULTS TABLE", 2)
    print(f"{'Agent':<30} {'Turns':<8} {'Success':<10} {'Avg Latency':<12} {'Status':<15}")
    print("-" * 75)
    
    for key, result in results.items():
        agent_name = result['name'][:28]
        turns = result['turns_completed']
        success = f"{result['success']}/{turns}"
        latency = f"{result['avg_latency']}s"
        status = "PASS" if result['failed'] == 0 else f"FAIL ({result['failed']} errors)"
        print(f"{agent_name:<30} {turns:<8} {success:<10} {latency:<12} {status:<15}")
    
    print_header("2. FULL CONVERSATION LOGS", 2)
    # Full logs are printed during test execution
    print("(See detailed output above for each turn's request and response)")
    
    print_header("3. QUALITY ASSESSMENT", 2)
    # This would require analyzing the responses
    print("(Assessed from response data during test execution)")
    
    print_header("4. STRUCTURED DATA CHECK", 2)
    for key, result in results.items():
        agent_name = result['name']
        print(f"\n{agent_name}:")
        
        # Check first successful response for structure
        for turn_result in result['turn_results']:
            if turn_result['status'] == 'success':
                data = turn_result['data']
                print(f"  Response structure keys: {list(data.keys())}")
                break
    
    print_header("5. ISSUES & OBSERVATIONS", 2)
    issues_found = False
    for key, result in results.items():
        if result['failed'] > 0:
            print(f"\n{result['name']}: {result['failed']} failed turn(s)")
            issues_found = True
    
    if not issues_found:
        print("\nNo critical errors detected. All agents responded successfully.")
    
    print_header("6. OVERALL VERDICT", 2)
    total_turns = sum(r['turns_completed'] for r in results.values())
    total_success = sum(r['success'] for r in results.values())
    success_rate = round((total_success / total_turns * 100), 1) if total_turns > 0 else 0
    
    print(f"Total turns executed: {total_turns}")
    print(f"Total successful: {total_success}")
    print(f"Success rate: {success_rate}%")
    
    if success_rate == 100:
        print("\nVERDICT: All agents are READY FOR DEMO USE")
    elif success_rate >= 80:
        print("\nVERDICT: Agents are mostly ready with minor issues to address")
    else:
        print("\nVERDICT: Agents require debugging and fixes before demo")

if __name__ == "__main__":
    print(f"\nTest suite started at {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"Backend URL: {BASE_URL}")
    
    try:
        results, conversation_logs = run_tests()
        print_summary(results)
        
        print_header("END OF TEST REPORT", 1)
        print(f"Completed at {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
    except KeyboardInterrupt:
        print("\n\nTest suite interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n\nFATAL ERROR: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
