"""Run with Python, Playwright, Pillow and Microsoft Edge."""
import io
import json
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    page = browser.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
    page.goto(Path(__file__).with_name("index.html").resolve().as_uri())

    def load(data):
        page.set_input_files("#file", dict(name="图.excalidraw", mimeType="application/json",
                             buffer=json.dumps(data).encode()))

    def snapshot():
        page.wait_for_selector("#save:visible")
        with page.expect_download() as event:
            page.click("#save")
        return Image.open(io.BytesIO(event.value.path().read_bytes())).convert("RGB")

    page.keyboard.press("Tab")
    assert page.evaluate("document.activeElement.id") == "open"
    page.keyboard.press("Tab")
    page.keyboard.press("Enter")
    assert snapshot().size == (1040, 560)
    page.keyboard.press("ArrowRight")
    assert snapshot().size == (340, 200)
    page.keyboard.press("ArrowLeft")
    page.wait_for_selector("#save:visible")
    page.click("#full")
    page.wait_for_function("document.fullscreenElement !== null")
    page.keyboard.press("ArrowRight")
    page.wait_for_function("document.getElementById('list').selectedIndex===1")
    page.evaluate("document.exitFullscreen()")
    print("PASS demo, keyboard, fullscreen, download")

    data = page.evaluate("""()=>{
      const box=(id,x,color)=>({id,type:'rectangle',x,y:15,width:30,height:30,
        backgroundColor:color,roughness:0,fillStyle:'solid'});
      let elements=lib.convertToExcalidrawElements([
        box('red',-95,'#ff0000'),box('blue',-45,'#0000ff'),box('green',5,'#00ff00'),
        box('deleted',-95,'#000000')],{regenerateIds:false});
      elements[1].frameId='right';
      elements[3].isDeleted=true;
      const frame={id:'left',type:'frame',x:-100,y:0,width:100,height:60,angle:0,name:'<b>左</b>'};
      return {elements:[...elements,frame,{...frame,id:'right',x:-50,name:'右'}],
        appState:{viewBackgroundColor:'#ffeecc'}};
    }""")
    load(data)
    left = snapshot()
    assert left.size == (200,120)
    assert left.getpixel((40,60)) == (255,0,0)
    assert left.getpixel((140,60)) == (0,0,255)
    assert left.getpixel((100,60)) == (255,238,204)
    assert (0,255,0) not in left.getdata()
    assert page.locator("#list b").count() == 0
    page.select_option("#list",index=1)
    right = snapshot()
    assert right.getpixel((40,60)) == (0,0,255)
    assert right.getpixel((140,60)) == (0,255,0)
    assert (255,0,0) not in right.getdata()
    page.evaluate("()=>{show(0);show(1);show(0)}")
    assert snapshot().tobytes() == left.tobytes()
    print("PASS ownership, overlap, clipping, offsets, deletion, background, rapid navigation")

    page.set_viewport_size({"width":375,"height":812})
    assert page.evaluate("document.documentElement.scrollWidth<=375")
    for bad in [None,{},{"elements":[]},{"elements":data["elements"][:2]}] + [
        {"elements":[*data["elements"],dict(data["elements"][0],**patch)]}
        for patch in [{},{"id":"bad","type":"embeddable"},{"id":"bad","type":"image"},
                      {"id":"bad","type":"frame","angle":1},{"id":"bad","x":None}]]:
        page.evaluate("document.querySelector('output').textContent='reset'")
        load(bad)
        page.wait_for_function("document.querySelector('output').textContent.includes('失败')")
        assert not page.is_visible("#save") and not page.is_visible("#page")
    assert not errors, errors
    print("PASS mobile width, 9 invalid inputs, no external requests or page errors")
    browser.close()
