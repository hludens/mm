/**
 * ...
 * @author ...
 */
class cIcon extends MovieClip
{
	public var tip:Number
	public var helpText:String
	public function cIcon() 
	{
		
	}
	
	
	public function setTip(_tip:Number)
	{
		
		tip = _tip
		this["mcBl"].gotoAndPlay(1)
		gotoAndStop(_tip + 1)
		if (tip > 19) { 
			this["txt"]._visible = false 
			helpText = cGame.buildObjTitle[_tip];
		} else { 
			this["txt"].text = String(cGame.getCostBuild(_tip, cGame.playGamer)) + "$";
			this["txt"]._visible = true 
			helpText = cGame.buildObjTitle[_tip] + " " + this["txt"].text; 
		};
		
		
		if (!cGame.playGamer.checkEnable(tip)){myenable=false}
		update()
		
		
	}
	
	public function update()
	{
		if (cGame.playGamer.checkEnable(tip)){
			if (tip < 13) {
				myenable = (cGame.playGamer.money >= cGame.getCostBuild(tip, cGame.playGamer))	} else { 
					myenable = cSovetnik.en_array[tip - 20];
					
					}
		}
	}
	public function myClic()
	{
		if (tip < 13) {
			cGame.SelectedIcon(tip)
			cGame.selectToBuild = tip
			this["selectedMC"]._visible=true
			}else {
				cGame.SelectedIcon(tip)
				this["selectedMC"]._visible = true
				
				}
	}
	
	public function set myenable(value:Boolean ):Void 
	{
		this["shirmaMC"]._visible = !value
		this["but"]._visible = value
	}
	public function get myenable():Boolean { return !this["shirmaMC"]._visible; }
}