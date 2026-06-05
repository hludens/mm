class CBar extends MovieClip {
	private var zn:Number;
	public var MaxZn:Number;
	public function CBar() {
		zn = 100;
		this.gotoAndStop(1);
	}
	public function init(_max:Number) 
	{
		MaxZn = _max
		zn = 0
		numm = 0
		
	}
	
	public function set numm(n:Number) {
		
		zn = Math.min(MaxZn, Math.max(n, 0));
		this.gotoAndStop(int(zn/MaxZn*100+1));
	}
	public function get numm():Number {
		return zn;
	}
}
