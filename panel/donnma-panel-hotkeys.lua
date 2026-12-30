--[[
  配信パネルメーカー（https://donnma.com/tool/panel/）のホットキー

  OBS の「ツール → スクリプト」で読み込むと、「設定 → ホットキー」に
  「配信パネル：カウンター1 ＋」などが並びます。キーを決めて使います。

  押したときは、配信パネルのブラウザソース（URL に panel/view.html が入っているもの）の1つに
  javascript_event で donnmaPanelHotkey を送ります。中身を変えて保存するのは、そのページです
  （保存すると、ほかのパネルや OBS のドックにも伝わります）。

  キーを1つずつ決めるのが面倒なときは、スクリプトの画面の「演出のおすすめキーを入れる」を押します。
    演出1〜12  Ctrl＋Alt＋1〜9, 0, Q, W ／ 止める  Ctrl＋Alt＋Backspace
    （もう決めてあるキーは変えません）

  番号の数え方（作るページの「⌨ ホットキー」にも出ます）
    カウンター     カウンターのパネルを上から順に、その中のカウンターを 1, 2, 3…
    チェックリスト チェックリストのパネルを上から 1, 2, 3
    タイマー       タイマーのパネルを上から 1, 2, 3
    パネル         パネルの一覧の順に 1〜8
    演出           演出のパネルを上から順に、その中の演出を 1, 2, 3…
]]

obs = obslua

local HK = {}
local seq = 0
local target_name = ''

local function add(name, desc, act)
  table.insert(HK, { name = name, desc = desc, act = act })
end

for i = 1, 8 do
  add('donnma_panel_ct' .. i .. '_up', '配信パネル：カウンター' .. i .. ' ＋', '{"a":"ct","n":' .. i .. ',"d":1')
  add('donnma_panel_ct' .. i .. '_down', '配信パネル：カウンター' .. i .. ' −', '{"a":"ct","n":' .. i .. ',"d":-1')
end
for i = 1, 3 do
  add('donnma_panel_chk' .. i .. '_next', '配信パネル：チェックリスト' .. i .. ' 次をチェック', '{"a":"chk","n":' .. i .. ',"d":1')
  add('donnma_panel_chk' .. i .. '_back', '配信パネル：チェックリスト' .. i .. ' チェックを1つ戻す', '{"a":"chk","n":' .. i .. ',"d":-1')
end
for i = 1, 3 do
  add('donnma_panel_tm' .. i .. '_toggle', '配信パネル：タイマー' .. i .. ' 始める・止める', '{"a":"tm","n":' .. i .. ',"op":"toggle"')
  add('donnma_panel_tm' .. i .. '_reset', '配信パネル：タイマー' .. i .. ' リセット', '{"a":"tm","n":' .. i .. ',"op":"reset"')
  add('donnma_panel_tm' .. i .. '_lap', '配信パネル：タイマー' .. i .. ' ラップ', '{"a":"tm","n":' .. i .. ',"op":"lap"')
end
for i = 1, 8 do
  add('donnma_panel_show' .. i, '配信パネル：パネル' .. i .. ' 出す・隠す', '{"a":"show","n":' .. i)
end
for i = 1, 12 do
  add('donnma_panel_fx' .. i, '配信パネル：演出' .. i .. ' を流す', '{"a":"fx","n":' .. i)
end
add('donnma_panel_fx_stop', '配信パネル：演出を止める', '{"a":"fx","n":0')

-- 送り先のブラウザソースを探す（名前を決めていればそれ。なければ URL で探し、映っているものを先に）
local function find_target()
  if target_name ~= '' then
    return obs.obs_get_source_by_name(target_name)
  end
  local best_name, best_score = nil, -1
  local sources = obs.obs_enum_sources()
  if sources ~= nil then
    for _, s in ipairs(sources) do
      if obs.obs_source_get_unversioned_id(s) == 'browser_source' then
        local st = obs.obs_source_get_settings(s)
        local url = obs.obs_data_get_string(st, 'url')
        obs.obs_data_release(st)
        if string.find(url, 'panel/view.html', 1, true) then
          local score = 1
          if obs.obs_source_active(s) then score = 3 elseif obs.obs_source_showing(s) then score = 2 end
          if score > best_score then
            best_name, best_score = obs.obs_source_get_name(s), score
          end
        end
      end
    end
    obs.source_list_release(sources)
  end
  if best_name == nil then return nil end
  return obs.obs_get_source_by_name(best_name)
end

local function send(act)
  local src = find_target()
  if src == nil then
    obs.script_log(obs.LOG_WARNING, '配信パネルのブラウザソース（URL に panel/view.html が入っているもの）が見つかりません')
    return
  end
  seq = seq + 1
  local json = act .. ',"id":"' .. tostring(os.time()) .. '-' .. tostring(seq) .. '"}'
  local ph = obs.obs_source_get_proc_handler(src)
  local cd = obs.calldata_create()
  obs.calldata_set_string(cd, 'eventName', 'donnmaPanelHotkey')
  obs.calldata_set_string(cd, 'jsonString', json)
  obs.proc_handler_call(ph, 'javascript_event', cd)
  obs.calldata_destroy(cd)
  obs.obs_source_release(src)
end

-- 演出のおすすめキー（Ctrl＋Alt＋○）。まだキーを決めていないものだけに入れる
local EASY = { '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Q', 'W' }
local function easy_keys()
  local want = { donnma_panel_fx_stop = 'OBS_KEY_BACKSPACE' }
  for i, k in ipairs(EASY) do want['donnma_panel_fx' .. i] = 'OBS_KEY_' .. k end
  local n = 0
  for _, h in ipairs(HK) do
    if want[h.name] and h.id then
      local now = obs.obs_hotkey_save(h.id)
      local count = obs.obs_data_array_count(now)
      obs.obs_data_array_release(now)
      if count == 0 then
        local arr, d = obs.obs_data_array_create(), obs.obs_data_create()
        obs.obs_data_set_string(d, 'key', want[h.name])
        obs.obs_data_set_bool(d, 'control', true)
        obs.obs_data_set_bool(d, 'alt', true)
        obs.obs_data_array_push_back(arr, d)
        obs.obs_hotkey_load(h.id, arr)
        obs.obs_data_release(d)
        obs.obs_data_array_release(arr)
        n = n + 1
      end
    end
  end
  obs.script_log(obs.LOG_INFO, '演出のおすすめキーを ' .. n .. ' 個入れました')
end

function script_description()
  return [[<b>配信パネルメーカーのホットキー</b><br>
「設定 → ホットキー」の「配信パネル：〜」にキーを決めて使います。<br>
演出は、下の「おすすめキーを入れる」で Ctrl＋Alt＋1〜9, 0, Q, W（止める：Ctrl＋Alt＋Backspace）をまとめて入れられます。<br>
番号は、作るページ（donnma.com/tool/panel/）の「⌨ ホットキー」で確かめられます。]]
end

function script_properties()
  local props = obs.obs_properties_create()
  obs.obs_properties_add_text(props, 'target', '送り先のブラウザソースの名前（空なら自動）', obs.OBS_TEXT_DEFAULT)
  obs.obs_properties_add_button(props, 'easy', '演出のおすすめキーを入れる（Ctrl＋Alt＋1 など）', function()
    easy_keys()
    return false
  end)
  obs.obs_properties_add_button(props, 'test', 'ためす（カウンター1 を＋）', function()
    send('{"a":"ct","n":1,"d":1')
    return false
  end)
  obs.obs_properties_add_button(props, 'test_fx', 'ためす（演出1 を流す）', function()
    send('{"a":"fx","n":1')
    return false
  end)
  return props
end

function script_update(settings)
  target_name = obs.obs_data_get_string(settings, 'target') or ''
end

function script_load(settings)
  target_name = obs.obs_data_get_string(settings, 'target') or ''
  for _, h in ipairs(HK) do
    local act = h.act
    h.id = obs.obs_hotkey_register_frontend(h.name, h.desc, function(pressed)
      if pressed then send(act) end
    end)
    local arr = obs.obs_data_get_array(settings, h.name)
    obs.obs_hotkey_load(h.id, arr)
    obs.obs_data_array_release(arr)
  end
end

function script_save(settings)
  for _, h in ipairs(HK) do
    local arr = obs.obs_hotkey_save(h.id)
    obs.obs_data_set_array(settings, h.name, arr)
    obs.obs_data_array_release(arr)
  end
end
