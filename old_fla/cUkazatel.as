
/**
 * ...
 * @author ...
 */
class cUkazatel extends MovieClip
{
	
	public function cUkazatel() 
	{
		
		//1- select
		//2 - destroy
		//3 -attack
		//4-16 build
		//21-kamufl
		//22-raz
		//23-boom
		//trace(_parent.konsTip+" "+_parent._parent.konsTip)
		var n:Number = 1
		if (_parent._parent.Enemy) { 
			n = 3 
			if (cGame.selectToBuild == cGame.Sovet_Razvedka) { n = 22 }
			if (cGame.selectToBuild == cGame.Sovet_Udar) {n=23}
			
		}else {
			if (cGame.selectToBuild == cGame.BuildT_Destroy) { n = 2 }
			if ((cGame.selectToBuild < cGame.BuildT_Destroy)) { 
				n = cGame.selectToBuild +4; 
				if (_parent._parent.state != 0) {n=1}
				if ((cGame.selectToBuild == cGame.BuildT_MisUB) || (cGame.selectToBuild == cGame.BuildT_SeaPlan) || (cGame.selectToBuild == cGame.BuildT_BaseUB)) 
					{
						if (_parent._parent.tip == 2) { n = cGame.selectToBuild +4 }
						if (_parent._parent.konsTip > 0) { n = 1 };
						
					}
			}
			
			if (cGame.selectToBuild == cGame.Sovet_Kamuflag) {n=21}
		}
		
		
		
			
		
			
			
		
		gotoAndStop(n)
		
		
	}
	
	
	
	
}