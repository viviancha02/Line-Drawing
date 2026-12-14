require 'webrick'

ROOT = __dir__
PORT = 8000

# 자동 새로고침을 위해 확인할 파일 목록
WATCH_FILES = %w[index.html style.css sketch.js Particle.js]


# 파일을 읽어서 HTML이면 새로고침 스크립트를 넣어주는 서버
class LiveReloadHandler < WEBrick::HTTPServlet::AbstractServlet
  def initialize(server, root)
    super(server)
    @root = root
  end

  def do_GET(req, res)
    path = req.path == '/' ? '/index.html' : req.path
    file = File.expand_path(".#{path}", @root)

    unless file.start_with?(@root) && File.file?(file)
      res.status = 404
      res.body = 'Not found'
      return
    end

    content = File.binread(file)
    type = content_type(file)

    if type.include?('text/html')
      content = content.sub('</body>', reload_script + '</body>')
    end

    res['Content-Type'] = type
    res['Cache-Control'] = 'no-store'
    res.body = content
  end

  def content_type(file)
    case File.extname(file)
    when '.html' then 'text/html; charset=utf-8'
    when '.css'  then 'text/css; charset=utf-8'
    when '.js'   then 'text/javascript; charset=utf-8'
    when '.png'  then 'image/png'
    when '.jpg', '.jpeg' then 'image/jpeg'
    when '.svg'  then 'image/svg+xml'
    else 'application/octet-stream'
    end
  end

  # 0.5초마다 파일이 바뀌었는지 확인하고, 바뀌면 페이지를 새로고침한다
  def reload_script
    <<~HTML
      <script>
        (async () => {
          const version = () =>
            fetch('/__version', { cache: 'no-store' }).then((r) => r.text());

          let current = await version();
          setInterval(async () => {
            const next = await version();
            if (next !== current) location.reload();
          }, 500);
        })();
      </script>
    HTML
  end
end


server = WEBrick::HTTPServer.new(
  Port: PORT,
  BindAddress: '127.0.0.1',
  AccessLog: [],
  Logger: WEBrick::Log.new(File::NULL)
)

# 현재 파일들의 최신 수정 시간을 돌려준다
server.mount_proc('/__version') do |_req, res|
  newest = WATCH_FILES.map { |name| File.mtime(File.join(ROOT, name)).to_f }.max
  res['Content-Type'] = 'text/plain'
  res['Cache-Control'] = 'no-store'
  res.body = newest.to_s
end

server.mount('/', LiveReloadHandler, ROOT)

trap('INT') { server.shutdown }

puts "Line-Drawing: http://localhost:#{PORT}"
server.start
