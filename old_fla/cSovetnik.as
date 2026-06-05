/**
 * ...
 * @author ...
 */
class cSovetnik
{
	public static var  Sovet_Razvedka:Number = 20;
	public static var  Sovet_Udar:Number = 21;
	public static var  Sovet_AntiRadar:Number = 22;
	public static var  Sovet_Remont:Number = 23;
	public static var  Sovet_Sponsor:Number = 24;
	public static var  Sovet_Kamuflag:Number = 25;
	
	
	public static var  timer_Razvedka:Number = 0;
	public static var  timer_Udar:Number = 0;
	public static var  timer_AntiRadar:Number = 0;
	public static var  timer_Remont:Number = 0;
	public static var  timer_Sponsor:Number = 0;
	public static var  timer_Kamuflag:Number = 0;
	
	public static var  en_Razvedka:Boolean = true;
	public static var  en_Udar:Boolean = true;
	public static var  en_AntiRadar:Boolean = true;
	public static var  en_Remont:Boolean = true;
	public static var  en_Sponsor:Boolean = true;
	public static var  en_Kamuflag:Boolean = true;
	public static var  b_kamuflag:Boolean = true;
	public static var  en_array:Array=[]
	
	public static var temp_radar:Number=0
	public static var temp_timer_radar:Number=-1
	
	public function cSovetnik() 
	{
	timer_Razvedka= 0;
	timer_Udar= 0;
	timer_AntiRadar= 0;
	timer_Remont= 0;
	timer_Sponsor= 0;
	timer_Kamuflag= 0;
	}
	public static function initBatl() {
	timer_Razvedka= 0;
	timer_Udar= 0;
	timer_AntiRadar= 0;
	timer_Remont= 0;
	timer_Sponsor= 0;
	timer_Kamuflag = 0;
	temp_timer_radar = -1
	en_array = [en_Razvedka, en_Udar, en_AntiRadar, en_Remont, en_Sponsor, en_Kamuflag, b_kamuflag];
	}
	
	
	public static function update() {
		if (en_Razvedka) { timer_Razvedka = Math.min(100, timer_Razvedka + 0.1) }
		if (en_Udar) { timer_Udar = Math.min(100, timer_Udar + 0.1) }
		if (en_AntiRadar) { timer_AntiRadar = Math.min(100, timer_AntiRadar + 0.1) }
		if (en_Remont) { timer_Remont = Math.min(100, timer_Remont + 0.1) }
		if (en_Sponsor) { timer_Sponsor = Math.min(100, timer_Sponsor + 0.1) }
		if (en_Kamuflag&&b_kamuflag) { timer_Kamuflag = Math.min(100, timer_Kamuflag + 0.1) }
		if (temp_timer_radar > 0) {
			temp_timer_radar--
			if (temp_timer_radar==0){cGame.playCPU.Radar+=temp_radar}
			}
		
	}
	public static function getTimer(n:Number):Number {
		var a:Array = [timer_Razvedka, timer_Udar,	timer_AntiRadar, timer_Remont, timer_Sponsor,	timer_Kamuflag];
		return a[n - 20];
		}
	public static function effectSovetnik(n:Number)
	{
		if (n == Sovet_Razvedka) {
			cGame.selectToBuild = Sovet_Razvedka
			timer_Razvedka=0
			}
		if (n == Sovet_Udar) {
			cGame.selectToBuild = Sovet_Udar
			timer_Udar=0
			}
		if (n == Sovet_AntiRadar) {
			temp_radar = cGame.playCPU.Radar
			cGame.playCPU.Radar = 0
			temp_timer_radar = 200;
			timer_AntiRadar=0
			}
		if (n == Sovet_Remont) {
			timer_Remont = 0
			var tempEl:cMapEl
				for (var i:Number = 0; i <cGame.playGamer.mapWidth ; i++) {
					for (var j:Number = 0; j <cGame.playGamer.mapHeight ; j++) {
						tempEl = cGame.playGamer.getMapEl(i, j);
						if (tempEl.konsTip > -1) { tempEl.setMaxLive() };
					}
				}
			}
		if (n == Sovet_Sponsor) {
			cGame.money += 200;
			timer_Sponsor=0
			}
		if (n == Sovet_Kamuflag) {
			cGame.selectToBuild = cGame.BuildT_Kamuflag;
			timer_Kamuflag=0
		}
	}
	
}